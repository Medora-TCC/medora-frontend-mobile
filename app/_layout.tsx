import { PatientProvider } from "@/features/profile/state/PatientProvider";
import { SplashScreen } from "@/features/splash/presentation/screens/SplashScreen";
import {
  Inter_400Regular,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { I18nProvider } from "../providers/I18nProvider";
import { ThemeProvider } from "../providers/ThemeProvider";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_700Bold,
    PlusJakartaSans_600SemiBold,
    Inter_400Regular,
    Inter_600SemiBold,
  });

  if (!fontsLoaded) {
    return <SplashScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <I18nProvider>
          <ThemeProvider>
            <PatientProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </PatientProvider>
          </ThemeProvider>
        </I18nProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}