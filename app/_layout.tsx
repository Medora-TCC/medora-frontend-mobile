import { Stack } from "expo-router";
import "../global.css";
import { I18nProvider } from "./providers/I18nProvider";
import { ThemeProvider } from "./providers/ThemeProvider";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <Stack />
      </I18nProvider>
    </ThemeProvider>
  );
}