import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Constants from "expo-constants";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import Mail from "lucide-react-native/icons/mail";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

const SUPPORT_EMAIL = "ContatoMedora@gmail.com";
const FAQ_KEYS = ["schedule", "verification", "cancel", "telemedicine", "payments", "records"] as const;

export const SupportScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation("profile");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  const handleEmail = () => {
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t("support.contact.subject"))}`
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("support.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <ProfileSectionCard title={t("support.faq.title")}>
          {FAQ_KEYS.map((key) => (
            <FaqItem
              key={key}
              question={t(`support.faq.items.${key}.question`)}
              answer={t(`support.faq.items.${key}.answer`)}
              open={openKey === key}
              onToggle={() => setOpenKey(openKey === key ? null : key)}
            />
          ))}
        </ProfileSectionCard>

        <ProfileSectionCard title={t("support.contact.title")}>
          <Pressable
            onPress={handleEmail}
            className="flex-row items-center gap-3 py-1"
            accessibilityLabel={SUPPORT_EMAIL}
          >
            <Mail size={20} color={theme.primary} />
            <View className="flex-1">
              <Text
                className="text-sm"
                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
              >
                {t("support.contact.email")}
              </Text>
              <Text
                className="text-base"
                style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}
              >
                {SUPPORT_EMAIL}
              </Text>
            </View>
          </Pressable>
        </ProfileSectionCard>

        <View className="mt-2 items-center">
          <Text
            className="text-xs"
            style={{ color: theme.textMuted, fontFamily: fonts.body }}
          >
            {t("support.version", { version: appVersion })}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

type FaqItemProps = {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
};

const FaqItem = ({ question, answer, open, onToggle }: FaqItemProps) => {
  const theme = useTheme();
  return (
    <View>
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between py-1"
        accessibilityLabel={question}
      >
        <Text
          className="flex-1 pr-3 text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
        >
          {question}
        </Text>
        {open ? (
          <ChevronUp size={18} color={theme.textMuted} />
        ) : (
          <ChevronDown size={18} color={theme.textMuted} />
        )}
      </Pressable>
      {open && (
        <Text
          className="mt-1 text-sm"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {answer}
        </Text>
      )}
    </View>
  );
};
