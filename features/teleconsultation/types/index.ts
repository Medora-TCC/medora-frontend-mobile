export type CallStatus = "connecting" | "waiting" | "in-call" | "reconnecting" | "ended";

// o que impede ou atrapalha a chamada, mostrado na tela em vez de "aguardando"
export type CallProblem =
  | "unsupported" // Expo Go/web: sem o módulo nativo de vídeo
  | "permission" // câmera ou microfone negados
  | "notAllowed" // o servidor recusou a entrada nesta sala
  | "busy" // a sala está aberta com este paciente em outro aparelho
  | "finished" // a consulta foi concluída ou o horário acabou: não adianta tentar de novo
  | "connection"; // sem conexão com o servidor, tentando de novo

// câmera e microfone de um participante, trocados pelo sinal "media-state" do hub
export type MediaState = {
  camera: boolean;
  mic: boolean;
};

export type ChatMessage = {
  id: string;
  author: string;
  text: string;
  time: string; // HH:mm
  self: boolean;
};
