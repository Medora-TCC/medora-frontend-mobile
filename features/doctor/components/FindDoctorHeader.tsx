import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Sliders } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type FindDoctorHeaderProps = {
    onFilterPress: () => void;
    activeFiltersCount: number;
};

export const FindDoctorHeader = ({ onFilterPress, activeFiltersCount }: FindDoctorHeaderProps) => {
    const theme = useTheme();

    return (
        <View
            className="px-4 pt-12 pb-4 border-b flex-row items-center justify-between"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
            <Text
                className="flex-1 text-left text-2xl"
                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
                Encontre o Doutor
            </Text>
            <Pressable
                onPress={onFilterPress}
                className="relative h-11 w-11 items-center justify-center rounded-full"
            >
                <Sliders size={24} color={theme.primary} />
                {activeFiltersCount > 0 && (
                    <View
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full items-center justify-center"
                        style={{ backgroundColor: theme.primary }}
                    >
                        <Text
                            style={{
                                color: theme.textInverse,
                                fontFamily: fonts.body,
                                fontSize: 10,
                                fontWeight: "bold",
                            }}
                        >
                            {activeFiltersCount}
                        </Text>
                    </View>
                )}
            </Pressable>
        </View>
    );
};
