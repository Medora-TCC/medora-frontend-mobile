import { useTheme } from "@/providers/ThemeProvider";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { fonts } from "@/shared/theme/constants/fonts";
import Sliders from "lucide-react-native/icons/sliders-vertical";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

type FindDoctorHeaderProps = {
    onFilterPress: () => void;
    activeFiltersCount: number;
};

export const FindDoctorHeader = ({ onFilterPress, activeFiltersCount }: FindDoctorHeaderProps) => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");

    return (
        <ScreenHeader
            title={t("search.title")}
            showBack={false}
            trailing={
                <Pressable
                    onPress={onFilterPress}
                    accessibilityRole="button"
                    accessibilityLabel={t("common:a11y.openFilters")}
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
