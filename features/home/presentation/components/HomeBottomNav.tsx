import { BottomNav } from "@/shared/components/BottomNav";
import { useRouter } from "expo-router";
import { House, Stethoscope, User } from "lucide-react-native";

type HomeBottomNavProps = {
    activeKey?: string;
};

export const HomeBottomNav = ({ activeKey = "home" }: HomeBottomNavProps) => {
    const router = useRouter();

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
