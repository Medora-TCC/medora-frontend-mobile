import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ReactNode } from "react";
import { Text, View } from "react-native";

type TopBarProps = {
    title: string;
    trailing?: ReactNode;
};

export const TopBar = ({ title, trailing }: TopBarProps) => {
    const theme = useTheme();

    return (
        <View
            className="flex-row items-center justify-between border-b px-4 pb-4 pt-12"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
            <Text
                className="flex-1 text-left text-2xl"
                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
                {title}
            </Text>

            {trailing ?? <View className="h-11 w-11" />}
        </View>
    );
};