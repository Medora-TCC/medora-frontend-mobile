import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { DocumentContainer } from "@/shared/components/document/DocumentContainer";
import { DocumentList } from "@/shared/components/document/DocumentList";
import { DocumentSection } from "@/shared/components/document/DocumentSection";
import { DocumentText } from "@/shared/components/document/DocumentText";
import { fonts } from "@/shared/theme/constants/fonts";

const renderValue = (key: string, value: any): React.ReactNode => {
  if (key === "title") return null;

  if (typeof value === "string") {
    return <DocumentText key={key}>{value}</DocumentText>;
  }

  if (Array.isArray(value)) {
    return <DocumentList key={key} items={value} />;
  }

  if (typeof value === "object" && value !== null) {
    if (value.title) {
      return (
        <DocumentSection key={key} title={value.title}>
          {renderSectionContent(value)}
        </DocumentSection>
      );
    }

    return <View key={key}>{renderSectionContent(value)}</View>;
  }

  return null;
};

const renderSectionContent = (section: any): React.ReactNode => Object.entries(section).map(([k, v]) => renderValue(k, v));

export const PrivacyScreen = () => {
  const { t } = useTranslation("privacyPolicy");
  const theme = useTheme();
  const router = useRouter();

  const sections = t("sections", { returnObjects: true }) as any;
  const translationNotice = t("translationNotice", { defaultValue: "" });

  return (
    <View className="flex-1">
      <DocumentContainer>
        <Text className="text-2xl mb-2" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
          {t("title")}
        </Text>

        {!!translationNotice && (
          <Text className="text-sm mb-4" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
            {translationNotice}
          </Text>
        )}

        {Object.entries(sections).map(([key, section]: [string, any]) => (
          <DocumentSection key={key} title={section.title}>
            {renderSectionContent(section)}
          </DocumentSection>
        ))}

        <Button title="Back" onPress={() => router.back()} />
      </DocumentContainer>
    </View>
  );
};