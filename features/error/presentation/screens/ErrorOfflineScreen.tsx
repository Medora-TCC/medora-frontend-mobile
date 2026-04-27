import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function ErrorOfflineScreen() {
    const router = useRouter();
    const theme = useTheme();
    const { t } = useTranslation("common");

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
            return;
        }

        router.replace("/");
    };

    const handleRetry = () => {
        router.replace("/");
    };

    return (
        <View
            className="flex-1 px-4 pb-6 md:px-6"
            style={{ backgroundColor: theme.surfaceAlt }}
        >
            <View className="flex-1 items-center justify-center">
                <Text
                    className="text-6xl"
                    style={{ color: theme.primary, fontFamily: fonts.heading }}
                >
                    OFF
                </Text>

                <Text
                    className="mt-4 text-2xl text-center"
                    style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                >
                    {t("offlineErrorTitle")}
                </Text>

                <Text
                    className="mt-2 text-sm text-center"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                >
                    {t("offlineErrorDescription")}
                </Text>
            </View>

            <View className="w-full gap-3">
                <Button title={t("retry")} onPress={handleRetry} />
                <Button title={t("back")} onPress={handleBack} variant="outline" />
            </View>
        </View>
    );
}