import { useTheme } from "@/providers/ThemeProvider";
import { TopBar } from "@/shared/components/TopBar";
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
        <TopBar
            title="Encontre o Doutor"
            trailing={
                <Pressable
                    onPress={onFilterPress}
                    className="relative h-11 w-11 items-center justify-center rounded-full"
                >
                    <Sliders size={24} color={theme.primary} />
                    {activeFiltersCount > 0 && (
                        <View
                            className="absolute -right-2 -top-2 h-5 w-5 items-center justify-center rounded-full"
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
            }
        />
    );
};
