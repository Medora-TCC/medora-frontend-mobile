import { darkTheme } from "@/shared/theme/constants/dark";
import { lightTheme } from "@/shared/theme/constants/light";
import { createContext, PropsWithChildren, useContext } from "react";
import { useColorScheme } from "react-native";

const ThemeContext = createContext(lightTheme);

export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const scheme = useColorScheme();
  const theme = scheme === "dark" ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);