import { darkTheme } from "@/shared/theme/constants/dark";
import { lightTheme } from "@/shared/theme/constants/light";
import { createContext, PropsWithChildren, useContext, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

export type ThemeMode = "system" | "light" | "dark";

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
  // sempre começa no tema claro; "Sistema" e "Escuro" continuam nas Configurações
  const [mode, setMode] = useState<ThemeMode>("light");

  const value = useMemo<ThemeContextValue>(() => {
    const effective =
      mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
    const palette = effective === "dark" ? darkTheme : lightTheme;
    return { ...palette, mode, isDark: effective === "dark", setMode };
  }, [mode, scheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
