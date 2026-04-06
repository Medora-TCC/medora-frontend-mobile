import { useTheme } from "@/providers/ThemeProvider";
import { ScrollView, View } from "react-native";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { HomeSpecialtiesSection } from "../components/HomeSpecialtiesSection";

export default function HomeScreen() {
    const theme = useTheme();

    return (
        <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
            <ScrollView
                className="flex-1 px-4 pt-6"
                style={{ backgroundColor: theme.surfaceAlt }}
                contentContainerStyle={{ paddingBottom: 24 }}
            >
                <HomeSpecialtiesSection />
                <View className="h-4" />
            </ScrollView>

            <View className="px-4 pb-4">
                <HomeBottomNav activeKey="home" />
            </View>
        </View>
    );
}
