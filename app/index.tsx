import { useAuth } from "@/features/auth/hooks/useAuth";
import { SplashScreen } from "@/features/splash/presentation/screens/SplashScreen";
import { Redirect } from "expo-router";

export default function Index() {
  const { status } = useAuth();

  if (status === "loading") return <SplashScreen />;

  return <Redirect href={status === "authenticated" ? "/home" : "/(auth)/login"} />;
}
