import { useCallback, useEffect, useRef, useState } from "react";

import {
  isWebRTCAvailable,
  mediaDevices,
  RTCPeerConnection,
  type MediaStream,
  type RTCSessionDescription,
} from "../lib/webrtc";
import type { CallStatus } from "../types";

const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

// enabled: só liga câmera e microfone depois que o paciente aceitou o termo de telemedicina
export const useTeleconsultation = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CallStatus>("connecting");
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [unreadMessages] = useState(0);

  const peerConnection = useRef<InstanceType<NonNullable<typeof RTCPeerConnection>> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    if (!isWebRTCAvailable || !mediaDevices || !RTCPeerConnection) {
      setStatus("waiting");
      return;
    }

    const devices = mediaDevices;
    const PeerConnection = RTCPeerConnection;
    let active = true;
    let started: MediaStream | null = null;

    const start = async () => {
      const stream = await devices.getUserMedia({ audio: true, video: true });
      if (!active) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      started = stream;
      setLocalStream(stream);

      const pc = new PeerConnection(ICE_SERVERS);
      peerConnection.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // @ts-ignore — react-native-webrtc emits ontrack
      pc.ontrack = (event: { streams: MediaStream[] }) => {
        if (event.streams[0]) {
          setRemoteStream(event.streams[0]);
          setStatus("in-call");
        }
      };

      setStatus("waiting");

      // TODO: backend
    };

    // permissão de câmera/microfone negada: fica na espera em vez de estourar uma promise sem tratamento
    start().catch(() => {
      if (active) setStatus("waiting");
    });

    return () => {
      active = false;
      peerConnection.current?.close();
      // sair da tela (voltar do sistema, por exemplo) também desliga câmera e microfone
      started?.getTracks().forEach((t) => t.stop());
    };
  }, [enabled]);

  const toggleMic = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    }
    setIsMicOn((v) => !v);
  }, [localStream]);

  const toggleCamera = useCallback(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
    }
    setIsCameraOn((v) => !v);
  }, [localStream]);

  const endCall = useCallback(() => {
    peerConnection.current?.close();
    localStream?.getTracks().forEach((t) => t.stop());
    setStatus("ended");
  }, [localStream]);

  const acceptRemoteAnswer = useCallback(async (answer: RTCSessionDescription) => {
    await peerConnection.current?.setRemoteDescription(answer);
  }, []);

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
    acceptRemoteAnswer,
  };
};
