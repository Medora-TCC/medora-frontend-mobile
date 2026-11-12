import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

export const PrivacyScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation("profile");
  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("privacy.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <ProfileSectionCard title={t("privacy.security.title")}>
          <DocumentRow
            label={t("privacy.security.recoveryCodes")}
            onPress={() => router.push("/(profile)/recovery-codes" as never)}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("privacy.documents.title")}>
          <DocumentRow
            label={t("privacy.documents.privacy")}
            onPress={() => router.push("/(policy)/privacy" as never)}
          />
          <DocumentRow
            label={t("privacy.documents.terms")}
            onPress={() => router.push("/(policy)/terms" as never)}
          />
        </ProfileSectionCard>

      </ScrollView>

    </View>
  );
};

type DocumentRowProps = {
  label: string;
  onPress: () => void;
};

const DocumentRow = ({ label, onPress }: DocumentRowProps) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between py-1"
      accessibilityLabel={label}
    >
      <Text
        className="text-base"
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      <ChevronRight size={18} color={theme.textMuted} />
    </Pressable>
  );
};
