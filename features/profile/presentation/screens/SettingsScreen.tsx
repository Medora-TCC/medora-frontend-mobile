import { ThemeMode, useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePatient } from "../../state/PatientProvider";
import { OptionPickerDialog } from "../components/OptionPickerDialog";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

type LanguageOption = "pt" | "en" | "es";

// cada idioma no próprio nome, para quem não lê o idioma atual achar o seu
const LANGUAGE_NAMES: Record<LanguageOption, string> = {
  pt: "Português",
  en: "English",
  es: "Español",
};

const THEME_MODES: ThemeMode[] = ["system", "light", "dark"];

export const SettingsScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, i18n } = useTranslation("profile");

  const { patient } = usePatient();
  const language = i18n.language as LanguageOption;
  const [picker, setPicker] = useState<"theme" | "language" | null>(null);

  // a troca de senha usa o mesmo fluxo do "esqueci a senha" (código por e-mail e nova senha),
  // com textos próprios pelo context "change"
  const handleChangePassword = () =>
    router.push({ pathname: "/(auth)/forgot-password", params: patient ? { email: patient.email, context: "change" } : { context: "change" } });

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("settings.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <ProfileSectionCard title={t("settings.sections.appearance.title")}>
          <SelectRow
            label={t("settings.sections.appearance.theme")}
            value={t(`settings.sections.appearance.themeOptions.${theme.mode}`)}
            onPress={() => setPicker("theme")}
          />
          <SelectRow
            label={t("settings.sections.appearance.language")}
            value={LANGUAGE_NAMES[language] ?? language.toUpperCase()}
            onPress={() => setPicker("language")}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("settings.sections.account.title")}>
          <Pressable
            onPress={handleChangePassword}
            className="py-1"
          >
            <Text
              className="text-base"
              style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}
            >
              {t("settings.sections.account.changePassword")}
            </Text>
          </Pressable>
        </ProfileSectionCard>
      </ScrollView>

      <OptionPickerDialog
        visible={picker === "theme"}
        title={t("settings.sections.appearance.theme")}
        options={THEME_MODES.map((mode) => ({
          value: mode,
          label: t(`settings.sections.appearance.themeOptions.${mode}`),
        }))}
        value={theme.mode}
        onSelect={theme.setMode}
        onClose={() => setPicker(null)}
      />

      <OptionPickerDialog
        visible={picker === "language"}
        title={t("settings.sections.appearance.language")}
        options={(Object.keys(LANGUAGE_NAMES) as LanguageOption[]).map((code) => ({
          value: code,
          label: LANGUAGE_NAMES[code],
        }))}
        value={language}
        onSelect={(code) => i18n.changeLanguage(code)}
        onClose={() => setPicker(null)}
      />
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
