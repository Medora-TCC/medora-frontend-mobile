import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { Stack } from "expo-router";

export default function AppointmentLayout() {
  return (
    <RequireAuth>
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
    </RequireAuth>
  );
}
