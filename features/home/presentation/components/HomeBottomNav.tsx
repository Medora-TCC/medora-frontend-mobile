import { BottomNav } from "@/shared/components/BottomNav";
import { useRouter } from "expo-router";
import { CalendarDays, House, Stethoscope, User } from "lucide-react-native";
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
                    onPress: () => router.push("/(home)/home"),
                    icon: (color) => <House size={20} color={color} />,
                    testID: "bottom-nav-home",
                },
                {
                    key: "doctor",
                    label: "Doutores",
                    onPress: () => router.push("/(doctor)/find"),
                    icon: (color) => <Stethoscope size={20} color={color} />,
                    testID: "bottom-nav-doctor",
                },
                {
                    key: "appointments",
                    label: t("myAppointments.navLabel"),
                    onPress: () => router.push("/(appointment)/list" as never),
                    icon: (color) => <CalendarDays size={20} color={color} />,
                    testID: "bottom-nav-appointments",
                },
                {
                    key: "profile",
                    label: "Perfil",
                    onPress: () => router.push("/(home)/profile"),
                    icon: (color) => <User size={20} color={color} />,
                    testID: "bottom-nav-profile",
                },
            ]}
        />
    );
};
