import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, PermissionsAndroid, Platform } from "react-native";
import * as signalR from "@microsoft/signalr";
import { incall } from "../lib/incal";

import {
  isWebRTCAvailable,
  mediaDevices,
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  type MediaStream,
} from "../lib/webrtc";
import type { CallProblem, CallStatus, MediaState } from "../types";

const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const RETRY_MS = 3000;
// tempo para o médico tentar recuperar a conexão (ele manda uma nova oferta) antes de o app refazer tudo
const ICE_RECOVER_MS = 8000;

// mensagens do hub (TeleAppointmentHub e validadores) que não adianta repetir: o paciente não pode entrar nesta sala
const NOT_ALLOWED_ERRORS = [
  "Usuário inválido",
  "Perfil",
  "not a patient",
  "Patient not found",
  "not in this appointment",
  "não encontrada",
  "Acesso negado",
];
const ROOM_NOT_OPEN = "ainda não foi aberta";
// consulta concluída (deixa de estar confirmada) ou horário encerrado: o hub recusa a entrada de vez
const ROOM_FINISHED = ["not confirmed", "already ended"];
const ROOM_BUSY = "outro participante";

// o médico avisa pelo sinal "media-state" quando desliga a câmera ou o microfone
const DEFAULT_REMOTE_MEDIA: MediaState = { camera: true, mic: true };

const requestAndroidPermissions = async () => {
  if (Platform.OS !== "android") return true;
  const res = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.CAMERA,
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  ]);
  return Object.values(res).every((r) => r === PermissionsAndroid.RESULTS.GRANTED);
};

class PermissionDeniedError extends Error {}

type Options = {
  enabled?: boolean;
  meetingCode: string;
  apiBase: string;
  getAccessToken: () => string | null;
  // o médico saiu ou a sala recusou por ter acabado: a tela confere se a consulta foi concluída
  onCheckStatus?: () => void;
};

export const useTeleconsultation = ({
  enabled = true,
  meetingCode,
  apiBase,
  getAccessToken,
  onCheckStatus,
}: Options) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CallStatus>("connecting");
  const [problem, setProblem] = useState<CallProblem | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [remoteMedia, setRemoteMedia] = useState<MediaState>(DEFAULT_REMOTE_MEDIA);
  // o médico esteve na sala e saiu (fechou a aba, caiu)
  const [doctorLeft, setDoctorLeft] = useState(false);
  // lidos pela chamada sem recriá-la: um reinício abre trilhas novas e precisa manter mic e câmera como estavam
  const micOnRef = useRef(true);
  const cameraOnRef = useRef(true);
  const [unreadMessages] = useState(0);
  const [session, setSession] = useState(0);
  const askingPermissionRef = useRef(false);

  const peerConnection = useRef<any>(null);
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const endedRef = useRef(false);
  const getTokenRef = useRef(getAccessToken);

  const onCheckStatusRef = useRef(onCheckStatus);

  useEffect(() => {
    getTokenRef.current = getAccessToken;
    onCheckStatusRef.current = onCheckStatus;
  }, [getAccessToken, onCheckStatus]);

  // derruba a chamada e entra de novo na sala com uma conexão nova; ao entrar, o médico recebe
  // "paciente entrou" e manda a oferta outra vez
  const restartSession = useCallback(() => {
    if (!endedRef.current) setSession((s) => s + 1);
  }, []);

  // conta ao médico se o microfone e a câmera do paciente estão ligados
  const sendMediaState = useCallback(() => {
    const payload: MediaState = { camera: cameraOnRef.current, mic: micOnRef.current };
    connectionRef.current
      ?.invoke("SendSignal", { type: "media-state", payload: JSON.stringify(payload) })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (!enabled || !meetingCode) return;
    endedRef.current = false;
    setProblem(null);

    if (
      !isWebRTCAvailable || !mediaDevices || !RTCPeerConnection ||
      !RTCIceCandidate || !RTCSessionDescription
    ) {
      // Expo Go e web não têm o módulo nativo de vídeo
      setStatus("waiting");
      setProblem("unsupported");
      return;
    }

    const devices = mediaDevices;
    const PeerConnection = RTCPeerConnection;
    const IceCandidate = RTCIceCandidate;
    const SessionDescription = RTCSessionDescription;

    let active = true;
    let started: MediaStream | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let iceTimer: ReturnType<typeof setTimeout> | null = null;
    let remoteDescSet = false;
    let hasRemote = false;
    const pendingCandidates: any[] = [];

    // um só reinício agendado por vez (onclose e a falha do start podem chegar juntos)
    const scheduleRestart = () => {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(restartSession, RETRY_MS);
    };

    const clearIceTimer = () => {
      if (iceTimer) clearTimeout(iceTimer);
      iceTimer = null;
    };

    const start = async () => {
      askingPermissionRef.current = true;
      try {
        if (!(await requestAndroidPermissions())) throw new PermissionDeniedError();

        let stream: MediaStream;
        try {
          // sem resolução o Android manda 640x480, que fica borrado na tela do médico
          stream = await devices.getUserMedia({
            audio: true,
            video: { facingMode: "user", width: 1280, height: 720, frameRate: 30 },
          });
        } catch {
          throw new PermissionDeniedError();
        }

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        started = stream;
        stream.getAudioTracks().forEach((t) => (t.enabled = micOnRef.current));
        stream.getVideoTracks().forEach((t) => (t.enabled = cameraOnRef.current));
        setLocalStream(stream);
        incall.start();

        const pc = new PeerConnection(ICE_SERVERS);
        peerConnection.current = pc;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        const connection = new signalR.HubConnectionBuilder()
          .withUrl(`${apiBase}/hubs/telemedicine`, {
            accessTokenFactory: async () => (await getTokenRef.current() ?? ""),
          })
          .withAutomaticReconnect()
          .build();
        connectionRef.current = connection;

        const send = (type: string, payload?: string) =>
          connection.invoke("SendSignal", { type, payload }).catch(() => { });

        const flushCandidates = async () => {
          while (pendingCandidates.length) {
            const c = pendingCandidates.shift();
            await pc.addIceCandidate(new IceCandidate(c)).catch(() => { });
          }
        };

        // @ts-ignore — react-native-webrtc
        pc.ontrack = (event: { streams: MediaStream[] }) => {
          if (event.streams[0]) {
            hasRemote = true;
            setDoctorLeft(false);
            setRemoteStream(event.streams[0]);
            setStatus("in-call");
          }
        };
        // @ts-ignore
        pc.onicecandidate = (e: { candidate: any }) => {
          if (e.candidate) send("ice-candidate", JSON.stringify(e.candidate));
        };
        // queda de rede no meio da chamada: avisa e, se o médico não recuperar a conexão, refaz tudo
        // @ts-ignore
        pc.oniceconnectionstatechange = () => {
          if (!active) return;
          const state = pc.iceConnectionState;
          if (state === "connected" || state === "completed") {
            clearIceTimer();
            if (hasRemote) setStatus("in-call");
            return;
          }
          if ((state === "disconnected" || state === "failed") && hasRemote) {
            setStatus("reconnecting");
            if (!iceTimer) {
              iceTimer = setTimeout(() => {
                iceTimer = null;
                const now = pc.iceConnectionState;
                if (active && now !== "connected" && now !== "completed") restartSession();
              }, ICE_RECOVER_MS);
            }
          }
        };

        // o médico só entra depois do paciente quando saiu e voltou (recarregou a página ou caiu):
        // a conexão de vídeo antiga não serve para a nova dele, então o app entra de novo na sala
        connection.on("UserJoined", (role: string) => {
          if (role === "doctor") restartSession();
        });

        const applyRemoteMedia = (payload: string) => {
          try {
            setRemoteMedia({ ...DEFAULT_REMOTE_MEDIA, ...JSON.parse(payload) });
          } catch {
            // sinal malformado: mantém o último estado
          }
        };

        connection.on("ReceiveSignal", async ({ type, payload }: { type: string; payload: string }) => {
          try {
            if (type === "offer") {
              await pc.setRemoteDescription(new SessionDescription(JSON.parse(payload)));
              remoteDescSet = true;
              await flushCandidates();
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              await send("answer", JSON.stringify(answer));
            } else if (type === "ice-candidate") {
              const candidate = JSON.parse(payload);
              if (remoteDescSet) await pc.addIceCandidate(new IceCandidate(candidate));
              else pendingCandidates.push(candidate);
            } else if (type === "media-state") {
              applyRemoteMedia(payload);
            }
          } catch (e) {
            console.warn("Erro ao tratar sinal", type, e);
          }
        });

        connection.on("UserLeft", (role: string) => {
          if (role !== "doctor") return;
          clearIceTimer();
          hasRemote = false;
          setRemoteStream(null);
          setRemoteMedia(DEFAULT_REMOTE_MEDIA);
          setDoctorLeft(true);
          setStatus("waiting");
          onCheckStatusRef.current?.();
        });

        const join = async () => {
          if (!active) return;
          try {
            await connection.invoke("JoinRoom", meetingCode);
            if (active) {
              setProblem(null);
              setStatus("waiting");
              sendMediaState();
            }
          } catch (err: any) {
            if (!active) return;
            const msg = String(err?.message ?? err);
            setStatus("waiting");
            if (ROOM_FINISHED.some((m) => msg.includes(m))) {
              setProblem("finished");
              onCheckStatusRef.current?.();
              return;
            }
            if (NOT_ALLOWED_ERRORS.some((m) => msg.includes(m))) {
              console.warn("JoinRoom falhou:", msg);
              setProblem("notAllowed");
              return;
            }
            // sala ainda fechada é a espera normal pelo médico; o resto aparece na tela enquanto tenta de novo
            if (msg.includes(ROOM_NOT_OPEN)) setProblem(null);
            else if (msg.includes(ROOM_BUSY)) setProblem("busy");
            else setProblem("connection");
            retryTimer = setTimeout(join, RETRY_MS);
          }
        };

        connection.onreconnecting(() => {
          if (active) setProblem("connection");
        });
        connection.onreconnected(() => {
          join();
        });
        connection.onclose(() => {
          // a reconexão automática desistiu: começa de novo do zero
          if (active) {
            setProblem("connection");
            scheduleRestart();
          }
        });

        setStatus("waiting");
        try {
          await connection.start();
        } catch {
          if (!active) return;
          setProblem("connection");
          scheduleRestart();
          return;
        }
        await join();
      } finally {
        // o AppState volta a 'active' um instante depois do diálogo fechar
        setTimeout(() => { askingPermissionRef.current = false; }, 1500);
      }
    };

    start().catch((e) => {
      if (!active) return;
      setStatus("waiting");
      if (e instanceof PermissionDeniedError) {
        setProblem("permission");
        return;
      }
      console.warn("[teleconsulta] start falhou:", e);
      setProblem("connection");
    });

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      clearIceTimer();
      connectionRef.current?.stop().catch(() => { });
      connectionRef.current = null;
      peerConnection.current?.close();
      peerConnection.current = null;
      started?.getTracks().forEach((t) => t.stop());
      incall.stop();
      setRemoteStream(null);
    };
  }, [enabled, meetingCode, apiBase, session, restartSession, sendMediaState]);

  useEffect(() => {
    let prev = AppState.currentState!;
    const sub = AppState.addEventListener("change", (next) => {
      if (/inactive|background/.test(prev) && next === "active" && !askingPermissionRef.current) {
        restartSession();
      }
      prev = next;
    });
    return () => sub.remove();
  }, [restartSession]);

  const toggleMic = useCallback(() => {
    micOnRef.current = !micOnRef.current;
    localStream?.getAudioTracks().forEach((t) => (t.enabled = micOnRef.current));
    setIsMicOn(micOnRef.current);
    sendMediaState();
  }, [localStream, sendMediaState]);

  const toggleCamera = useCallback(() => {
    cameraOnRef.current = !cameraOnRef.current;
    localStream?.getVideoTracks().forEach((t) => (t.enabled = cameraOnRef.current));
    setIsCameraOn(cameraOnRef.current);
    sendMediaState();
  }, [localStream, sendMediaState]);

  const endCall = useCallback(() => {
    endedRef.current = true;
    connectionRef.current?.stop().catch(() => { });
    peerConnection.current?.close();
    localStream?.getTracks().forEach((t) => t.stop());
    incall.stop();
    setStatus("ended");
  }, [localStream]);

  return {
    localStream,
    remoteStream,
    remoteMedia,
    doctorLeft,
    status,
    problem,
    isMicOn,
    isCameraOn,
    unreadMessages,
    toggleMic,
    toggleCamera,
    endCall,
  };
};
