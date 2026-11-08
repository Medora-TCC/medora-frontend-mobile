import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { hyphenateSpecialty } from "../../utils/specialtyIcon";

type SpecialtyCardProps = {
    title: string;
    icon: React.ReactNode | ((color: string) => React.ReactNode);
    onPress?: () => void;
    testID?: string;
};

export const SpecialtyCard = ({ title, icon, onPress, testID }: SpecialtyCardProps) => {
    const theme = useTheme();
    const { t } = useTranslation("common");

    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityHint={t("home.specialtyHint")}
            className="min-h-24 flex-1 items-center justify-center rounded-xl border px-1 py-2"
            style={({ pressed }) => ({
                backgroundColor: pressed ? theme.primarySubtle : theme.surface,
                borderColor: theme.borderHover,
            })}
        >
            <View
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.primarySubtle, borderColor: theme.border, borderWidth: 1 }}
            >
                {typeof icon === "function" ? icon(theme.primaryText) : icon}
            </View>

            {/* No máximo 2 linhas para todos os cards terem a mesma altura */}
            <Text
                className="mt-1.5 text-center text-sm"
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                android_hyphenationFrequency="normal"
                style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
            >
                {hyphenateSpecialty(title)}
            </Text>
        </Pressable>
    );
};
