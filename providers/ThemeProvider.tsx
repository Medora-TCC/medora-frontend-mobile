import { darkTheme } from "@/shared/theme/constants/dark";
import { lightTheme } from "@/shared/theme/constants/light";
import { readPreference, savePreference } from "@/shared/storage/preferences";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

export type ThemeMode = "system" | "light" | "dark";
const THEME_MODES: ThemeMode[] = ["system", "light", "dark"];

type ThemeContextValue = typeof lightTheme & {
  mode: ThemeMode;
  // tema em uso de fato (o "sistema" já resolvido)
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  ...lightTheme,
  mode: "light",
  isDark: false,
  setMode: () => {},
});

export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const scheme = useColorScheme();
  // começa no tema claro; se o paciente já escolheu outro neste aparelho, usa o salvo
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    readPreference("theme").then((saved) => {
      if (!alive) return;
      if (saved && THEME_MODES.includes(saved as ThemeMode)) setModeState(saved as ThemeMode);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // a troca nas Configurações fica salva para a próxima vez
  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    savePreference("theme", next);
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const effective =
      mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
    const palette = effective === "dark" ? darkTheme : lightTheme;
    return { ...palette, mode, isDark: effective === "dark", setMode };
  }, [mode, scheme, setMode]);

  // espera ler o tema salvo para não piscar o claro antes do escuro
  if (!ready) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
