import { useAuth } from "@/features/auth/hooks/useAuth";
import { AuthProvider } from "@/features/auth/state/AuthProvider";
import { usePushNotifications } from "@/features/notifications/usePushNotifications";
import { PatientProvider } from "@/features/profile/state/PatientProvider";
import { SplashScreen } from "@/features/splash/presentation/screens/SplashScreen";
import { setLogoutReason } from "@/shared/auth/logoutReason";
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
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider, router, Stack } from "expo-router";
import * as SystemUI from "expo-system-ui";
import { HeroUINativeProvider } from "heroui-native/provider";
import { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "../global.css";
import { I18nProvider } from "../providers/I18nProvider";
import { ThemeProvider, useTheme } from "../providers/ThemeProvider";

function SessionTimeoutShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { isAuthenticated, signOut } = useAuth();
  usePushNotifications();

  const { touch } = useSessionTimeout(async () => {
    if (!isAuthenticated) return;

    await signOut();
    // depois do signOut: ele limpa o motivo (sair pelo menu não mostra aviso)
    setLogoutReason("inactivity");
    router.replace("/(auth)/login");
  });

  return (
    <View style={{ flex: 1 }} onTouchStart={touch}>
      {children}
    </View>
  );
}

// Fundo do navegador nas cores do app: sem isso, o fundo padrão (claro) aparece por baixo
// da tela durante a animação de voltar e pisca branco
function NavigationTheme({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = useTheme();
  const base = theme.isDark ? DarkTheme : DefaultTheme;

  // a janela do app também, que aparece em volta dos modais e das trocas de tela
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.surfaceAlt).catch(() => {});
  }, [theme.surfaceAlt]);

  return (
    <NavigationThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: theme.primary,
          background: theme.surfaceAlt,
          card: theme.surface,
          text: theme.textPrimary,
          border: theme.border,
        },
      }}
    >
      {children}
    </NavigationThemeProvider>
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
      {/* acompanha o teclado: as telas com formulário rolam até o campo em foco (KeyboardScroll) */}
      <KeyboardProvider>
      <HeroUINativeProvider>
        <I18nProvider>
          <ThemeProvider>
            <AuthProvider>
              <PatientProvider>
                <SessionTimeoutShell>
                  <NavigationTheme>
                    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
                      {/* perfil do médico sobe como folha por cima da tela anterior, que fica visível atrás;
                          a própria tela anima a subida e o fundo escurecendo */}
                      <Stack.Screen
                        name="(doctor)"
                        options={{ presentation: "transparentModal", animation: "none", contentStyle: { backgroundColor: "transparent" } }}
                      />
                    </Stack>
                  </NavigationTheme>
                </SessionTimeoutShell>
              </PatientProvider>
            </AuthProvider>
          </ThemeProvider>
        </I18nProvider>
      </HeroUINativeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
