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
import type { CallStatus } from "../types";

const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const RETRY_MS = 3000;
const FATAL_ERRORS = ["inválido", "não encontrado", "Acesso negado", "já está em uma sala"];

const requestAndroidPermissions = async () => {
  if (Platform.OS !== "android") return true;
  const res = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.CAMERA,
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  ]);
  return Object.values(res).every((r) => r === PermissionsAndroid.RESULTS.GRANTED);
};

type Options = {
  enabled?: boolean;
  meetingCode: string;
  apiBase: string;
  getAccessToken: () => string | null;
};

export const useTeleconsultation = ({
  enabled = true,
  meetingCode,
  apiBase,
  getAccessToken,
}: Options) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CallStatus>("connecting");
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [unreadMessages] = useState(0);
  const [session, setSession] = useState(0);
  const askingPermissionRef = useRef(false);

  const peerConnection = useRef<any>(null);
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const endedRef = useRef(false);
  const getTokenRef = useRef(getAccessToken);

  useEffect(() => {
    getTokenRef.current = getAccessToken;
  }, [getAccessToken]);

  useEffect(() => {
    console.log("[teleconsulta] effect", { enabled, meetingCode, isWebRTCAvailable });
    if (!enabled || !meetingCode) return;
    endedRef.current = false;

    if (
      !isWebRTCAvailable || !mediaDevices || !RTCPeerConnection ||
      !RTCIceCandidate || !RTCSessionDescription
    ) {
      setStatus("waiting");
      return;
    }

    const devices = mediaDevices;
    const PeerConnection = RTCPeerConnection;
    const IceCandidate = RTCIceCandidate;
    const SessionDescription = RTCSessionDescription;

    let active = true;
    let started: MediaStream | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let remoteDescSet = false;
    const pendingCandidates: any[] = [];

    const start = async () => {
      askingPermissionRef.current = true;
      try {
        console.log("[tc] 1 permissões");
        if (!(await requestAndroidPermissions())) throw new Error("permissão negada");

        console.log("[tc] 2 getUserMedia");
        const stream = await devices.getUserMedia({ audio: true, video: { facingMode: "user" } });
        console.log("[tc] 3 stream ok");

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        started = stream;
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
            setRemoteStream(event.streams[0]);
            setStatus("in-call");
          }
        };
        // @ts-ignore
        pc.onicecandidate = (e: { candidate: any }) => {
          if (e.candidate) send("ice-candidate", JSON.stringify(e.candidate));
        };

        connection.on("UserJoined", (role: string) => {
          if (role === "doctor") send("ready");
        });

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
            }
          } catch (e) {
            console.warn("Erro ao tratar sinal", type, e);
          }
        });

        connection.on("UserLeft", () => {
          setRemoteStream(null);
          setStatus("waiting");
        });

        const join = async () => {
          if (!active) return;
          try {
            await connection.invoke("JoinRoom", meetingCode);
            if (active) setStatus("waiting");
          } catch (err: any) {
            if (!active) return;
            const msg = String(err?.message ?? err);
            if (FATAL_ERRORS.some((m) => msg.includes(m))) {
              console.warn("JoinRoom falhou:", msg);
              setStatus("waiting");
              return;
            }
            setStatus("waiting");
            retryTimer = setTimeout(join, RETRY_MS);
          }
        };

        connection.onreconnected(() => {
          join();
        });

        setStatus("waiting");
        await connection.start();
        await join();
      } finally {
        // o AppState volta a 'active' um instante depois do diálogo fechar
        setTimeout(() => { askingPermissionRef.current = false; }, 1500);
      }
    };

    start().catch((e) => {
      console.warn("[teleconsulta] start falhou:", e);
      if (active) setStatus("waiting");
    });

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      connectionRef.current?.stop().catch(() => { });
      connectionRef.current = null;
      peerConnection.current?.close();
      peerConnection.current = null;
      started?.getTracks().forEach((t) => t.stop());
      incall.stop();
      setRemoteStream(null);
    };
  }, [enabled, meetingCode, apiBase, session]);

  useEffect(() => {
    let prev = AppState.currentState!;
    const sub = AppState.addEventListener("change", (next) => {
      if (/inactive|background/.test(prev) && next === "active" && !endedRef.current) {
        setSession((s) => s + 1);
      }
      prev = next;
    });
    return () => sub.remove();
  }, []);

  const toggleMic = useCallback(() => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    setIsMicOn((v) => !v);
  }, [localStream]);

  const toggleCamera = useCallback(() => {
    localStream?.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
    setIsCameraOn((v) => !v);
  }, [localStream]);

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
    status,
    isMicOn,
    isCameraOn,
    unreadMessages,
    toggleMic,
    toggleCamera,
    endCall,
  };
};