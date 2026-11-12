import { ImageSourcePropType } from "react-native";

// área destacada no print, em fração da tela (0 a 1): se trocar o print, ajuste só estes números
export type HighlightArea = { top: number; left: number; width: number; height: number };

export type OnboardingSlide = {
  key: "find" | "book" | "teleconsultation" | "appointments";
  image: ImageSourcePropType;
  highlight: HighlightArea;
};

// os prints ficam em assets/images/onboarding: troque pelo print real com o mesmo nome (proporção 9:19.5)
export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    // aba Buscar: campo de busca e botão de filtro
    key: "find",
    image: require("@/assets/images/onboarding/find.png"),
    highlight: { top: 0.09, left: 0.025, width: 0.95, height: 0.09 },
  },
  {
    // agendamento, etapa do horário: tipo de consulta e dias
    key: "book",
    image: require("@/assets/images/onboarding/book.png"),
    highlight: { top: 0.21, left: 0.025, width: 0.95, height: 0.23 },
  },
  {
    // início: botão Entrar na sala do card da próxima consulta
    key: "teleconsultation",
    image: require("@/assets/images/onboarding/home.png"),
    highlight: { top: 0.29, left: 0.06, width: 0.88, height: 0.08 },
  },
  {
    // Consultas: card com o tipo e o status
    key: "appointments",
    image: require("@/assets/images/onboarding/list.png"),
    highlight: { top: 0.17, left: 0.025, width: 0.95, height: 0.18 },
  },
];
