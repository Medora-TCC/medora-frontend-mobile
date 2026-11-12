import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { useTheme } from "@/providers/ThemeProvider";
import { InlineLink } from "@/shared/components/InlineLink";
import { fonts } from "@/shared/theme/constants/fonts";
import { LucideIcon } from "lucide-react-native";
import { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// O texto vem do i18n como objeto: { title, ...parágrafos, listas e subseções }
type DocumentNode = string | string[] | { title?: string; [key: string]: DocumentNode | undefined };

type Props = {
  title: string;
  icon: LucideIcon;
  lastUpdated?: string;
  translationNotice?: string;
  sections: Record<string, { title: string; [key: string]: DocumentNode }>;
  // destino do trecho <link>...</link> do texto
  onLinkPress?: () => void;
};

// "1. ACEITAÇÃO DOS TERMOS" -> "Aceitação dos termos"; siglas entre parênteses, como (DPO), ficam como estão
const toSentenceCase = (text: string) => {
  if (text !== text.toUpperCase()) return text;
  const lower = text.toLocaleLowerCase();
  const sentence = lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
  return sentence.replace(/\(([^)]+)\)/g, (_, inner: string) => `(${inner.toLocaleUpperCase()})`);
};

// a numeração vem da ordem das seções, não do texto (que tinha dois "11.")
const withoutNumber = (title: string) => title.replace(/^\d+(\.\d+)*\.?\s+/, "");

export const PolicyDocument = ({ title, icon: Icon, lastUpdated, translationNotice, sections, onLinkPress }: Props) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const renderText = (text: string, key: string) => {
    const parts = text.split(/<link>(.*?)<\/link>/);

    return (
      <Text key={key} className="text-sm leading-6" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
        {parts.map((part, index) =>
          index % 2 === 1 && onLinkPress ? (
            <InlineLink key={index} onPress={onLinkPress}>
              {part}
            </InlineLink>
          ) : (
            part
          ),
        )}
      </Text>
    );
  };

  const renderList = (items: string[], key: string) => (
    <View key={key} className="gap-2">
      {items.map((item, index) => (
        <View key={index} className="flex-row gap-3">
          <View className="mt-2.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.primary }} />
          <Text className="flex-1 text-sm leading-6" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderContent = (node: Record<string, DocumentNode | undefined>): ReactNode =>
    Object.entries(node).map(([key, value]) => {
      if (key === "title" || value === undefined) return null;
      if (typeof value === "string") return renderText(value, key);
      if (Array.isArray(value)) return renderList(value, key);

      return (
        <View key={key} className="gap-2">
          {!!value.title && (
            <Text className="mt-2 text-sm" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
              {toSentenceCase(value.title)}
            </Text>
          )}
          {renderContent(value)}
        </View>
      );
    });

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={title} />

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View className="mb-4 items-center rounded-2xl border p-5" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
          <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: theme.primarySubtle }}>
            <Icon size={22} color={theme.primary} />
          </View>
          <Text className="mt-3 text-center text-xl" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
            {title}
          </Text>
          {!!lastUpdated && (
            <Text className="mt-1 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
              {lastUpdated}
            </Text>
          )}
          {!!translationNotice && (
            <Text
              className="mt-3 rounded-lg p-3 text-xs"
              style={{ color: theme.textSecondary, backgroundColor: theme.surfaceAlt, fontFamily: fonts.body }}
            >
              {translationNotice}
            </Text>
          )}
        </View>

        {Object.entries(sections).map(([key, section], index) => (
          <View
            key={key}
            className="mb-3 gap-2 rounded-2xl border p-4"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <View className="mb-1 flex-row items-center gap-3">
              <View className="h-7 w-7 items-center justify-center rounded-full" style={{ backgroundColor: theme.primarySubtle }}>
                <Text className="text-xs" style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}>
                  {index + 1}
                </Text>
              </View>
              <Text className="flex-1 text-base" style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}>
                {toSentenceCase(withoutNumber(section.title))}
              </Text>
            </View>
            {renderContent(section)}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};
