import { BottomNav } from "@/shared/components/BottomNav";
import { useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import House from "lucide-react-native/icons/house";
import Stethoscope from "lucide-react-native/icons/stethoscope";
import User from "lucide-react-native/icons/user";
import { useTranslation } from "react-i18next";

type HomeBottomNavProps = {
    activeKey?: string;
};

export const HomeBottomNav = ({ activeKey = "home" }: HomeBottomNavProps) => {
    const router = useRouter();
    const { t } = useTranslation("appointments");

    return (
        <BottomNav
            activeKey={activeKey}
            items={[
                {
                    key: "home",
                    label: "Inicio",
                    onPress: () => router.navigate("/(tabs)/home"),
                    icon: (color) => <House size={20} color={color} />,
                    testID: "bottom-nav-home",
                },
                {
                    key: "doctor",
                    label: "Doutores",
                    onPress: () => router.navigate("/(tabs)/find"),
                    icon: (color) => <Stethoscope size={20} color={color} />,
                    testID: "bottom-nav-doctor",
                },
                {
                    key: "appointments",
                    label: t("myAppointments.navLabel"),
                    onPress: () => router.navigate("/(tabs)/list" as never),
                    icon: (color) => <CalendarDays size={20} color={color} />,
                    testID: "bottom-nav-appointments",
                },
                {
                    key: "profile",
                    label: "Perfil",
                    onPress: () => router.navigate("/(tabs)/profile"),
                    icon: (color) => <User size={20} color={color} />,
                    testID: "bottom-nav-profile",
                },
            ]}
        />
    );
};
