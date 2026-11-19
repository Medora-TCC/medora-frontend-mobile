import i18n from "@/shared/i18n";
import { supportedLanguages } from "@/shared/i18n/config";
import { readPreference, savePreference } from "@/shared/storage/preferences";
import { PropsWithChildren, useEffect, useState } from "react";

// começa em português e, se o paciente já escolheu outro idioma neste aparelho, aplica antes de mostrar o app
export const I18nProvider = ({ children }: PropsWithChildren) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    readPreference("language").then(async (saved) => {
      if (saved && supportedLanguages.includes(saved) && saved !== i18n.language) {
        await i18n.changeLanguage(saved);
      }
      if (alive) setReady(true);
    });

    // toda troca de idioma (nas Configurações) fica salva para a próxima vez
    const save = (lng: string) => {
      savePreference("language", lng);
    };
    i18n.on("languageChanged", save);
    return () => {
      alive = false;
      i18n.off("languageChanged", save);
    };
  }, []);

  return ready ? children : null;
};
