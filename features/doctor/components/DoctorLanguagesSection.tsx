import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { DoctorProfileSection } from "./DoctorProfileSection";

export const DoctorLanguagesSection = ({ languages }: { languages: string[] }) => {
  const theme = useTheme();
  const { t } = useTranslation("doctor");

  if (languages.length === 0) return null;

  return (
    <DoctorProfileSection title={t("sections.languages")}>
      <View className="flex-row flex-wrap gap-2">
        {languages.map((code) => (
          <View
            key={code}
            className="rounded-full border px-3 py-1.5"
            style={{ backgroundColor: theme.surfaceRaised, borderColor: theme.border }}
          >
            <Text style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 13 }}>
              {t(`languageNames.${code}`, { defaultValue: code.toUpperCase() })}
            </Text>
          </View>
        ))}
      </View>
    </DoctorProfileSection>
  );
};
