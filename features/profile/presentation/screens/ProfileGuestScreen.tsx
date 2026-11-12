import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import UserRound from "lucide-react-native/icons/user-round";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export const ProfileGuestScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("profile");

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <View className="flex-1 items-center justify-center px-6">
        <View
          className="h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.primarySubtle }}
        >
          <UserRound size={24} color={theme.primary} />
        </View>

        <Text
          className="mt-4 text-2xl text-center"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("guest.title")}
        </Text>

        <Text
          className="mt-2 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("guest.description")}
        </Text>

        <View className="mt-6 w-full">
          <Button title={t("guest.login")} onPress={() => router.replace("/login")} />
        </View>
      </View>

      <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
        <HomeBottomNav activeKey="profile" />
      </View>
    </View>
  );
};
