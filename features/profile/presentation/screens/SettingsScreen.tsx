import { ThemeMode, useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { usePatient } from "../../state/PatientProvider";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "../components/ScreenHeader";
import { SettingsToggleRow } from "../components/SettingsToggleRow";

type LanguageOption = "pt" | "en" | "es";

export const SettingsScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t, i18n } = useTranslation("profile");

  const { resetPatient } = usePatient();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const language = i18n.language as LanguageOption;

  const handleDeleteConfirm = () => {
    // TODO: chamar API para excluir conta
    setDeleteOpen(false);
    resetPatient();
    router.replace("/(auth)/register");
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme.mode) + 1) % order.length];
    theme.setMode(next);
  };

  const cycleLanguage = () => {
    const order: LanguageOption[] = ["pt", "en", "es"];
    const next = order[(order.indexOf(language) + 1) % order.length] ?? "pt";
    i18n.changeLanguage(next);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("settings.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <ProfileSectionCard title={t("settings.sections.notifications.title")}>
          <SettingsToggleRow
            label={t("settings.sections.notifications.push")}
            value={pushEnabled}
            onValueChange={setPushEnabled}
          />
          <SettingsToggleRow
            label={t("settings.sections.notifications.email")}
            value={emailEnabled}
            onValueChange={setEmailEnabled}
          />
          <SettingsToggleRow
            label={t("settings.sections.notifications.reminders")}
            value={remindersEnabled}
            onValueChange={setRemindersEnabled}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("settings.sections.appearance.title")}>
          <SelectRow
            label={t("settings.sections.appearance.theme")}
            value={t(`settings.sections.appearance.themeOptions.${theme.mode}`)}
            onPress={cycleTheme}
          />
          <SelectRow
            label={t("settings.sections.appearance.language")}
            value={language.toUpperCase()}
            onPress={cycleLanguage}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("settings.sections.account.title")}>
          <Pressable
            onPress={() => router.push("/(auth)/reset-password")}
            className="py-1"
          >
            <Text
              className="text-base"
              style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}
            >
              {t("settings.sections.account.changePassword")}
            </Text>
          </Pressable>
          <Pressable onPress={() => setDeleteOpen(true)} className="py-1">
            <Text
              className="text-base"
              style={{ color: theme.danger, fontFamily: fonts.bodySemiBold }}
            >
              {t("settings.sections.account.deleteAccount")}
            </Text>
          </Pressable>
        </ProfileSectionCard>
      </ScrollView>

      <Dialog
        visible={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("deleteDialog.title")}
        footer={
          <>
            <Button
              title={t("deleteDialog.cancel")}
              variant="secondary"
              onPress={() => setDeleteOpen(false)}
            />
            <Button title={t("deleteDialog.confirm")} onPress={handleDeleteConfirm} />
          </>
        }
      >
        <Text
          className="text-base"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("deleteDialog.message")}
        </Text>
      </Dialog>
    </View>
  );
};

type SelectRowProps = {
  label: string;
  value: string;
  onPress: () => void;
};

const SelectRow = ({ label, value, onPress }: SelectRowProps) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between"
      accessibilityLabel={label}
    >
      <Text
        className="text-base"
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      <View className="flex-row items-center gap-1">
        <Text
          className="text-sm"
          style={{ color: theme.textSecondary, fontFamily: fonts.bodySemiBold }}
        >
          {value}
        </Text>
        <ChevronRight size={18} color={theme.textMuted} />
      </View>
    </Pressable>
  );
};
