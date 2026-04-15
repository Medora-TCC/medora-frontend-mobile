import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text, View } from "react-native";

type SpecialtyCardProps = {
    title: string;
    icon: React.ReactNode | ((color: string) => React.ReactNode);
    onPress?: () => void;
    testID?: string;
};

export const SpecialtyCard = ({ title, icon, onPress, testID }: SpecialtyCardProps) => {
    const theme = useTheme();

    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            accessibilityRole="button"
            className="min-h-24 flex-1 items-center rounded-xl border px-2 py-3"
            style={{
                backgroundColor: theme.surface,
                borderColor: theme.borderHover,
            }}
        >
            <View
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.primary }}
            >
                {typeof icon === "function" ? icon(theme.textInverse) : icon}
            </View>

            <Text
                className="mt-2 text-center text-sm"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                ellipsizeMode="tail"
                style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
            >
                {title}
            </Text>
        </Pressable>
    );
};
