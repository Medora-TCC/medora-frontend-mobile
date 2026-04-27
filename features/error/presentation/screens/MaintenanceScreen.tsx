import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const maintenanceGif = {
    uri: "https://www.imagensanimadas.com/data/media/515/martelo-imagem-animada-0026.gif",
};

export default function MaintenanceScreen() {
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

    return (
        <View
            className="flex-1 px-4 pb-6 md:px-6"
            style={{ backgroundColor: theme.surfaceAlt }}
        >
            <View className="flex-1 items-center justify-center">
                <Text
                    className="text-2xl text-center"
                    style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                >
                    {t("maintenanceTitle")}
                </Text>

                <Text
                    className="mt-2 text-sm text-center"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                >
                    {t("maintenanceDescription")}
                </Text>

                {/* TODO: Vou deixar um gif massa aqui depois */}
                <View
                    className="mt-6 overflow-hidden"
                    style={{ width: 96, height: 96 }}
                >
                    <Image
                        source={maintenanceGif}
                        contentFit="contain"
                        className="h-full w-full"
                        accessibilityLabel="maintenance-animation"
                    />
                </View>
            </View>

            <View className="w-full">
                <Button title={t("back")} onPress={handleBack} variant="outline" />
            </View>
        </View>
    );
}