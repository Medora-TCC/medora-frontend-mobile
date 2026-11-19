import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <RequireAuth>
      <Stack screenOptions={{ headerShown: false, animation: "fade" }} />
    </RequireAuth>
  );
}
