import { AppointmentListScreen } from "@/features/appointment/screens/AppointmentListScreen";
import { RequireAuth } from "@/features/auth/components/RequireAuth";

// antes ficava no grupo (appointment), que já exigia login
export default function List() {
  return (
    <RequireAuth>
      <AppointmentListScreen />
    </RequireAuth>
  );
}
