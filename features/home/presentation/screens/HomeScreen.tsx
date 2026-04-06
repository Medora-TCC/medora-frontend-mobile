import { useTheme } from "@/providers/ThemeProvider";
import { View } from "react-native";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { HomeSpecialtiesSection } from "../components/HomeSpecialtiesSection";

export default function HomeScreen() {
    const theme = useTheme();

    return (
        <View className="flex-1 px-4 pb-4" style={{ backgroundColor: theme.surfaceAlt }}>
            <View className="flex-1 justify-center">
                <HomeSpecialtiesSection />
            </View>

            <HomeBottomNav activeKey="home" />
        </View>
    );
}
