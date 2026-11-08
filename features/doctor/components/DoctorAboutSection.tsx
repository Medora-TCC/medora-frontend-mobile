import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { DoctorProfileSection } from "./DoctorProfileSection";

// texto longo começa recolhido em 4 linhas
const COLLAPSED_LINES = 4;
const LONG_BIO = 220;

export const DoctorAboutSection = ({ bio }: { bio?: string }) => {
  const theme = useTheme();
  const { t } = useTranslation("doctor");
  const [expanded, setExpanded] = useState(false);

  if (!bio) return null;

  const isLong = bio.length > LONG_BIO;

  return (
    <DoctorProfileSection title={t("sections.about")}>
      <Text
        numberOfLines={isLong && !expanded ? COLLAPSED_LINES : undefined}
        style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 }}
      >
        {bio}
      </Text>
      {isLong && (
        <Text
          onPress={() => setExpanded((value) => !value)}
          accessibilityRole="button"
          className="mt-1 self-end"
          style={{ color: theme.primary, fontFamily: fonts.bodySemiBold, fontSize: 13 }}
        >
          {t(expanded ? "about.less" : "about.more")}
        </Text>
      )}
    </DoctorProfileSection>
  );
};
