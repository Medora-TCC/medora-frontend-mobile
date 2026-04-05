import { BottomNav } from "@/shared/components/BottomNav";
import { Circle, House, User } from "lucide-react-native";

type HomeBottomNavProps = {
    activeKey?: string;
};

export const HomeBottomNav = ({ activeKey = "home" }: HomeBottomNavProps) => {
    return (
        <BottomNav
            activeKey={activeKey}
            items={[
                {
                    key: "home",
                    label: "Inicio",
                    onPress: () => { },
                    icon: (color) => <House size={20} color={color} />,
                    testID: "bottom-nav-home",
                },
                {
                    key: "generic-1",
                    label: "Item",
                    onPress: () => { },
                    icon: (color) => <Circle size={20} color={color} />,
                    testID: "bottom-nav-generic-1",
                },
                {
                    key: "generic-2",
                    label: "Item",
                    onPress: () => { },
                    icon: (color) => <Circle size={20} color={color} />,
                    testID: "bottom-nav-generic-2",
                },
                {
                    key: "profile",
                    label: "Perfil",
                    onPress: () => { },
                    icon: (color) => <User size={20} color={color} />,
                    testID: "bottom-nav-profile",
                },
            ]}
        />
    );
};
