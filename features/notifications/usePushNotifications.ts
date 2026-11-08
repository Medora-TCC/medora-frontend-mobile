import { useAuth } from "@/features/auth/hooks/useAuth";
import { router } from "expo-router";
import { useEffect } from "react";
import { configurePushPresentation, listenPushTaps, registerForPush } from "./push";

// Liga o push depois do login e trata o toque no aviso. No Expo Go e na web não faz nada.
export const usePushNotifications = () => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    configurePushPresentation().catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated) registerForPush().catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let stop: (() => void) | undefined;
    let active = true;

    listenPushTaps((appointmentId) => {
      if (appointmentId) router.push({ pathname: "/(appointment)/[id]", params: { id: appointmentId } } as never);
      else router.push("/(tabs)/home");
    })
      .then((unsubscribe) => {
        if (active) stop = unsubscribe;
        else unsubscribe();
      })
      .catch(() => {});

    return () => {
      active = false;
      stop?.();
    };
  }, [isAuthenticated]);
};
