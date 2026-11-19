import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Checkbox } from "@/shared/components/Checkbox";
import { Dialog } from "@/shared/components/Dialog";
import { Loading } from "@/shared/components/Loading";
import { ScreenFooter } from "@/shared/components/ScreenFooter";
import { fonts } from "@/shared/theme/constants/fonts";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ConsentTerm } from "../api/consent";
import type { ConsentState } from "../hooks/useTelemedicineConsent";

// O termo vem do servidor como texto: "1. Título" abre uma seção, "• " é item de lista e linha em branco separa parágrafos
const TermContent = ({ content }: { content: string }) => {
  const theme = useTheme();
  const text = { color: theme.textPrimary, fontFamily: fonts.body, fontSize: 16, lineHeight: 24 };

  return (
    <View>
      {content.split(/\r?\n/).map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <View key={index} className="h-2" />;

        if (/^\d+\.\s/.test(trimmed)) {
          return (
            <Text
              key={index}
              accessibilityRole="header"
              className="mt-2 mb-1"
              style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold, fontSize: 17, lineHeight: 24 }}
            >
              {trimmed}
            </Text>
          );
        }

        if (trimmed.startsWith("• ")) {
          return (
            <View key={index} className="mb-1 flex-row pl-1">
              <Text style={text}>{"•  "}</Text>
              <Text className="flex-1" style={text}>
                {trimmed.slice(2)}
              </Text>
            </View>
          );
        }

        return (
          <Text key={index} className="mb-1" style={text}>
            {trimmed}
          </Text>
        );
      })}
    </View>
  );
};

type Props = {
  state: ConsentState;
  term: ConsentTerm | null;
  submitting: boolean;
  failed: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onRetry: () => void;
};

export const ConsentDialog = ({ state, term, submitting, failed, onAccept, onDecline, onRetry }: Props) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation("teleconsultation");
  // seção 10 do termo: as duas autorizações são marcadas uma a uma, e só com as duas o aceite é liberado
  const [agreedCare, setAgreedCare] = useState(false);
  const [agreedData, setAgreedData] = useState(false);
  const agreed = agreedCare && agreedData;

  const bodyStyle = { color: theme.textSecondary, fontFamily: fonts.body, fontSize: 14 };

  if (state === "loading") {
    return (
      <Dialog visible onClose={onDecline} title={t("consent.title")}>
        <View className="items-center py-6">
          <Loading />
        </View>
      </Dialog>
    );
  }

  if (state === "unavailable" || state === "error") {
    const key = state === "unavailable" ? "consent.unavailable" : "consent.loadError";

    return (
      <Dialog
        visible
        onClose={onDecline}
        title={t("consent.title")}
        footer={
          <View className="w-full gap-3">
            {state === "error" && <Button title={t("consent.retry")} onPress={onRetry} />}
            <Button title={t("consent.back")} variant="outline" onPress={onDecline} />
          </View>
        }
      >
        <Text style={bodyStyle}>{t(key)}</Text>
      </Dialog>
    );
  }

  // o termo é longo: ocupa a tela inteira para dar para ler, e as autorizações ficam no fim do texto
  return (
    <Modal
      visible={state === "pending"}
      animationType="slide"
      onRequestClose={onDecline}
      statusBarTranslucent
    >
      <View className="flex-1" style={{ backgroundColor: theme.surface }}>
        <View
          className="flex-row items-start px-4 pb-3"
          style={{ paddingTop: insets.top + 12, borderBottomColor: theme.border, borderBottomWidth: 1 }}
        >
          <Text
            accessibilityRole="header"
            className="flex-1 pr-3 text-xl"
            style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
          >
            {term?.title ?? t("consent.title")}
          </Text>
          <Pressable
            onPress={onDecline}
            accessibilityRole="button"
            accessibilityLabel={t("consent.back")}
            className="-mr-2 -mt-2 h-11 w-11 items-center justify-center rounded-full"
          >
            <X size={22} color={theme.textSecondary} />
          </Pressable>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          <Text className="mb-4" style={{ ...bodyStyle, fontSize: 16, lineHeight: 24 }}>
            {t("consent.intro")}
          </Text>

          {/* o texto é o do termo vigente no servidor: é essa versão que fica registrada no aceite */}
          {!!term?.content && <TermContent content={term.content} />}

          {!!term?.version && (
            <Text className="mt-4 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
              {t("consent.version", { version: term.version })}
            </Text>
          )}

          <View className="mt-4 rounded-xl border p-3" style={{ borderColor: theme.border }}>
            <Checkbox checked={agreedCare} onChange={setAgreedCare}>
              {t("consent.agreeCare")}
            </Checkbox>
            <Checkbox checked={agreedData} onChange={setAgreedData}>
              {t("consent.agreeData")}
            </Checkbox>
          </View>
        </ScrollView>

        <ScreenFooter>
          <View className="gap-3">
            {failed && (
              <Text
                accessibilityRole="alert"
                className="text-center text-sm"
                style={{ color: theme.danger, fontFamily: fonts.body }}
              >
                {t("consent.acceptError")}
              </Text>
            )}
            {!agreed && (
              <Text className="text-center text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
                {t("consent.agreeHint")}
              </Text>
            )}
            <Button
              title={t("consent.accept")}
              onPress={onAccept}
              disabled={submitting || !agreed}
              loading={submitting}
            />
            <Button title={t("consent.decline")} variant="outline" onPress={onDecline} disabled={submitting} />
          </View>
        </ScreenFooter>
      </View>
    </Modal>
  );
};
