import { useTheme } from "@/providers/ThemeProvider";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";
import { HomeBottomNav } from "../components/HomeBottomNav";

export default function HomeScreen() {
    const theme = useTheme();

    return (
        <View className="flex-1 px-4 pb-4" style={{ backgroundColor: theme.surfaceAlt }}>
            <View className="flex-1 items-center justify-center">
                <Logo size={64} />

                <Text
                    className="mt-4 text-2xl"
                    style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                >
                    Medora Home
                </Text>

                <Text
                    className="mt-2 text-sm text-center"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                >
                    Inicio da jornada do paciente.
                </Text>
            </View>

            <HomeBottomNav activeKey="home" />
        </View>
    );
}
