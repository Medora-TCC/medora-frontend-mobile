// ATENÇÃO: Carrega react-native-webrtc só se o módulo nativo estiver disponível.
// Em Expo Go / web, exporta stubs para a UI continuar renderizando.

import { Platform } from "react-native";

type WebRTCModule = typeof import("react-native-webrtc");

let mod: WebRTCModule | null = null;

if (Platform.OS !== "web") {
  try {
    mod = require("react-native-webrtc") as WebRTCModule;
  } catch {
    mod = null;
  }
}

export const isWebRTCAvailable = mod !== null;

export const RTCView = mod?.RTCView ?? null;
export const RTCPeerConnection = mod?.RTCPeerConnection ?? null;
export const RTCIceCandidate = mod?.RTCIceCandidate ?? null;
export const RTCSessionDescription = mod?.RTCSessionDescription ?? null;
export const mediaDevices = mod?.mediaDevices ?? null;

export type MediaStream = import("react-native-webrtc").MediaStream;
export type RTCSessionDescription = import("react-native-webrtc").RTCSessionDescription;
export type RTCIceCandidate = import("react-native-webrtc").RTCIceCandidate;