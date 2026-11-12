import { ImageSourcePropType } from "react-native";

// área destacada no print, em fração da tela (0 a 1): se trocar o print, ajuste só estes números
export type HighlightArea = { top: number; left: number; width: number; height: number };

export type OnboardingSlide = {
  key: "find" | "verification" | "book" | "teleconsultation" | "appointments";
  image: ImageSourcePropType;
  highlight: HighlightArea;
};

// prints reais do app em assets/images/onboarding (720x1600, proporção 20:9);
// ao trocar um print, mantenha o nome e a proporção e confira o destaque
export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    // aba Doutores: campo de busca (o título encosta na borda do print e ficaria cortado)
    key: "find",
    image: require("@/assets/images/onboarding/find.jpg"),
    highlight: { top: 0.121, left: 0.035, width: 0.93, height: 0.056 },
  },
  {
    // perfil do médico: selo de verificação do CRM/RQE com a data
    key: "verification",
    image: require("@/assets/images/onboarding/verification.jpg"),
    highlight: { top: 0.194, left: 0.29, width: 0.545, height: 0.025 },
  },
  {
    // perfil do médico: botão Agendar consulta
    key: "book",
    image: require("@/assets/images/onboarding/book.jpg"),
    highlight: { top: 0.279, left: 0.0375, width: 0.925, height: 0.052 },
  },
  {
    // início: botão Entrar na sala do card da próxima consulta
    key: "teleconsultation",
    image: require("@/assets/images/onboarding/home.jpg"),
    highlight: { top: 0.656, left: 0.085, width: 0.83, height: 0.05 },
  },
  {
    // Consultas: card com o tipo da consulta e o status
    key: "appointments",
    image: require("@/assets/images/onboarding/list.jpg"),
    highlight: { top: 0.287, left: 0.0375, width: 0.925, height: 0.188 },
  },
];
