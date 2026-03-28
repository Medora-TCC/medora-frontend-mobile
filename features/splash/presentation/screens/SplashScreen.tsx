import { useTheme } from "@/app/providers/ThemeProvider";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Loading } from "@/shared/components/Loading";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";

export const SplashScreen = () => {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View
      className="flex-1 items-center justify-center px-4"
      style={{ backgroundColor: theme.surface }}>
      <Logo size={80} />

      <Text
        className="mt-6 text-2xl"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {t("appName")}
      </Text>

      <Text
        className="mt-1 text-sm text-center tracking-widest uppercase"
        style={{ color: theme.accent, fontFamily: fonts.headingSemiBold }}>
        {t("tagline")}
      </Text>

      <Text
        className="mt-1 text-sm text-center"
        style={{ color: theme.textMuted, fontFamily: fonts.body }}>
        {t("subtitle")}
      </Text>

      <View className="mt-6">
        <Loading size={8} />
      </View>
    </View>
  );
};