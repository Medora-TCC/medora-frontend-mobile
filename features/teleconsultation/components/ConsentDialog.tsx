import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

import type { ConsentTerm } from "../api/consent";
import type { ConsentState } from "../hooks/useTelemedicineConsent";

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
  const { t } = useTranslation("teleconsultation");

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

  return (
    <Dialog
      visible={state === "pending"}
      onClose={onDecline}
      title={term?.title ?? t("consent.title")}
      footer={
        <View className="w-full gap-3">
          {failed && (
            <Text
              accessibilityRole="alert"
              className="text-sm text-center"
              style={{ color: theme.danger, fontFamily: fonts.body }}
            >
              {t("consent.acceptError")}
            </Text>
          )}
          <Button title={t("consent.accept")} onPress={onAccept} disabled={submitting} loading={submitting} />
          <Button title={t("consent.decline")} variant="outline" onPress={onDecline} disabled={submitting} />
        </View>
      }
    >
      <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
        <Text className="mb-4" style={bodyStyle}>
          {t("consent.intro")}
        </Text>

        {/* o texto é o do termo vigente no servidor: é essa versão que fica registrada no aceite */}
        <Text style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 }}>
          {term?.content}
        </Text>

        {!!term?.version && (
          <Text className="mt-4 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
            {t("consent.version", { version: term.version })}
          </Text>
        )}
      </ScrollView>
    </Dialog>
  );
};
