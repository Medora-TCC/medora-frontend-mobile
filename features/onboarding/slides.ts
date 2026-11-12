import { ImageSourcePropType } from "react-native";

// área destacada no print, em fração da tela (0 a 1): se trocar o print, ajuste só estes números
export type HighlightArea = { top: number; left: number; width: number; height: number };

export type OnboardingSlide = {
  key: "find" | "book" | "teleconsultation" | "appointments";
  image: ImageSourcePropType;
  highlight: HighlightArea;
};

// prints reais do app em assets/images/onboarding (720x1600, proporção 20:9);
// ao trocar um print, mantenha o nome e a proporção e confira o destaque
export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    // aba Doutores: botão de filtro e campo de busca
    key: "find",
    image: require("@/assets/images/onboarding/find.jpg"),
    highlight: { top: 0.045, left: 0.02, width: 0.96, height: 0.14 },
  },
  {
    // perfil do médico: botão Agendar consulta
    key: "book",
    image: require("@/assets/images/onboarding/book.jpg"),
    highlight: { top: 0.27, left: 0.02, width: 0.96, height: 0.07 },
  },
  {
    // início: botão Entrar na sala do card da próxima consulta
    key: "teleconsultation",
    image: require("@/assets/images/onboarding/home.jpg"),
    highlight: { top: 0.645, left: 0.06, width: 0.88, height: 0.07 },
  },
  {
    // Consultas: card com o tipo da consulta e o status
    key: "appointments",
    image: require("@/assets/images/onboarding/list.jpg"),
    highlight: { top: 0.28, left: 0.04, width: 0.92, height: 0.2 },
  },
];
