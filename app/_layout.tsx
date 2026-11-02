import { useAuth } from "@/features/auth/hooks/useAuth";
import { AuthProvider } from "@/features/auth/state/AuthProvider";
import { PatientProvider } from "@/features/profile/state/PatientProvider";
import { SplashScreen } from "@/features/splash/presentation/screens/SplashScreen";
import { useSessionTimeout } from "@/shared/auth/useSessionTimeout";
import {
  Inter_400Regular,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import { HeroUINativeProvider } from "heroui-native/provider";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { I18nProvider } from "../providers/I18nProvider";
import { ThemeProvider } from "../providers/ThemeProvider";

function SessionTimeoutShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { isAuthenticated, signOut } = useAuth();

  const { touch } = useSessionTimeout(async () => {
    if (!isAuthenticated) return;

    await signOut();
    router.replace("/(auth)/login");
  });

  return (
    <View style={{ flex: 1 }} onTouchStart={touch}>
      {children}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_700Bold,
    PlusJakartaSans_600SemiBold,
    Inter_400Regular,
    Inter_600SemiBold,
  });

  // Se a fonte falhar, segue com a fonte do sistema em vez de travar no splash.
  if (!fontsLoaded && !fontError) {
    return <SplashScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <I18nProvider>
          <ThemeProvider>
            <AuthProvider>
              <PatientProvider>
                <SessionTimeoutShell>
                  <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
                </SessionTimeoutShell>
              </PatientProvider>
            </AuthProvider>
          </ThemeProvider>
        </I18nProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
