export type CallStatus = "connecting" | "waiting" | "in-call" | "ended";

export type ChatMessage = {
  id: string;
  author: string;
  text: string;
  time: string; // HH:mm
  self: boolean;
};
