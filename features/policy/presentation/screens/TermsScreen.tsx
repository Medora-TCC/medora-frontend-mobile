import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { DocumentContainer } from "@/shared/components/document/DocumentContainer";
import { DocumentList } from "@/shared/components/document/DocumentList";
import { DocumentSection } from "@/shared/components/document/DocumentSection";
import { DocumentText } from "@/shared/components/document/DocumentText";
import { InlineLink } from "@/shared/components/InlineLink";
import { fonts } from "@/shared/theme/constants/fonts";

const renderStringWithLinks = (text: string, onLinkPress: () => void): React.ReactNode => {
  const LINK_PATTERN = /(<link>.*?<\/link>)/g;

  if (!LINK_PATTERN.test(text)) return text;

  return text.split(/(<link>.*?<\/link>)/).map((part, i) => {
    const match = new RegExp(/^<link>(.*?)<\/link>$/).exec(part);
    if (match) {
      return (
        <InlineLink key={i} onPress={onLinkPress}>{match[1]}</InlineLink>
      );
    }
    return <Text key={i}>{part}</Text>;
  });
};

const renderValue = ( key: string, value: any, onPrivacyPress: () => void):React.ReactNode => {
  if (key === "title") return null;

  if (typeof value === "string") {
    const content = value.includes("<link>")
      ? renderStringWithLinks(value, onPrivacyPress)
      : value;
    return <DocumentText key={key}>{content}</DocumentText>;
  }

  if (Array.isArray(value)) {
    return <DocumentList key={key} items={value} />;
  }

  if (typeof value === "object" && value !== null) {
    if (value.title) {
      return (
        <DocumentSection key={key} title={value.title}>
          {renderSectionContent(value, onPrivacyPress)}
        </DocumentSection>
      );
    }
    return <View key={key}>{renderSectionContent(value, onPrivacyPress)}</View>;
  }

  return null;
};

const renderSectionContent = (section: any, onPrivacyPress: () => void): React.ReactNode =>
  Object.entries(section).map(([k, v]) => renderValue(k, v, onPrivacyPress));

export const TermsScreen = () => {
  const { t } = useTranslation("terms");
  const theme = useTheme();
  const router = useRouter();

  const sections = t("sections", { returnObjects: true }) as any;
  const translationNotice = t("translationNotice", { defaultValue: "" });
  const onPrivacyPress = () => router.push("/privacy");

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

        <Text className="text-sm mb-6" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
          {t("lastUpdated")}
        </Text>

        {Object.entries(sections).map(([key, section]: [string, any]) => (
          <DocumentSection key={key} title={section.title}>
            {renderSectionContent(section, onPrivacyPress)}
          </DocumentSection>
        ))}

        <Button title="Back" onPress={() => router.back()} />
      </DocumentContainer>
    </View>
  );
};