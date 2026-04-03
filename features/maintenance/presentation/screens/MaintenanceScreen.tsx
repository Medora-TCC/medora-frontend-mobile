import { useTheme } from "@/app/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const maintenanceGif = require("../../../../shared/assets/images/maintenance.gif");

export default function MaintenanceScreen() {
    const router = useRouter();
    const theme = useTheme();
    const { t } = useTranslation("common");

    return (
        <View
            className="flex-1 items-center justify-center px-6"
            style={{ backgroundColor: theme.surfaceAlt }}
        >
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

            <View
                className="mt-6 w-full overflow-hidden rounded-2xl border-2 border-dashed"
                style={{ borderColor: theme.accent, aspectRatio: 4 / 3 }}
            >
                <Image
                    source={maintenanceGif}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="contain"
                    autoplay
                />
            </View>

            <View className="mt-6 w-full">
                <Button title={t("back")} onPress={() => router.back()} />
            </View>
        </View>
    );
}