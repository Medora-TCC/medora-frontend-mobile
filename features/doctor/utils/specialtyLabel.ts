import { useCallback } from "react";
import { useTranslation } from "react-i18next";

const LOWERCASE_WORDS = new Set(["de", "da", "do", "das", "dos", "e"]);

// "CLÍNICA MÉDICA" -> "clinica_medica": é a chave da tradução em locales/<idioma>/specialties.json
export const specialtyKey = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");

// sem tradução (especialidade nova no banco), mostra o nome do banco sem as maiúsculas: "Clínica Médica"
const titleCase = (name: string) =>
  name
    .trim()
    .toLocaleLowerCase("pt-BR")
    .split(" ")
    .map((word, index) =>
      index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1),
    )
    .join(" ");

// Nome da especialidade no idioma do app. É um hook para a tela redesenhar quando o idioma muda.
export const useSpecialtyLabel = () => {
  const { t } = useTranslation("specialties");

  return useCallback((name: string) => t(specialtyKey(name), { defaultValue: titleCase(name) }), [t]);
};

// médico sem RQE não tem especialidade cadastrada; mostra "Clínico Geral" só como rótulo (não é especialidade gravada)
const GENERAL_PRACTITIONER = "Clínico Geral";

// várias especialidades numa linha: "Cardiology, Internal Medicine"
export const joinSpecialties = (names: string[], label: (name: string) => string) =>
  names.length > 0 ? names.map(label).join(", ") : label(GENERAL_PRACTITIONER);
