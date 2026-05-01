export type Doctor = {
  name: string;
  specialty: string;
  avatarUri?: string;
};

export type CallStatus = "connecting" | "waiting" | "in-call" | "ended";
