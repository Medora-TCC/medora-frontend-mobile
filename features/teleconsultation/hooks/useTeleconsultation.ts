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

export const useTeleconsultation = () => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CallStatus>("connecting");
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [unreadMessages] = useState(0);

  const peerConnection = useRef<InstanceType<NonNullable<typeof RTCPeerConnection>> | null>(null);

  useEffect(() => {
    if (!isWebRTCAvailable || !mediaDevices || !RTCPeerConnection) {
      setStatus("waiting");
      return;
    }

    const devices = mediaDevices;
    const PeerConnection = RTCPeerConnection;
    let active = true;

    const start = async () => {
      const stream = await devices.getUserMedia({ audio: true, video: true });
      if (!active) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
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

    start();

    return () => {
      active = false;
      peerConnection.current?.close();
    };
  }, []);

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
