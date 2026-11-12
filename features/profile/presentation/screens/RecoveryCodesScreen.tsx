import { useTheme } from "@/providers/ThemeProvider";
import type { InitiateMfaOutput } from "@/features/auth/api/mfa";
import { createRecoveryCodes, requestRecoveryCodesChallenge } from "@/features/auth/api/recoveryCodes";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { OtpInput } from "@/shared/components/OtpInput";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import AlertTriangle from "lucide-react-native/icons/triangle-alert";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

const CODE_LENGTH = 6;

const MONOSPACE = Platform.select({ ios: "Menlo", default: "monospace" });

type Step = "intro" | "verify" | "codes";

export const RecoveryCodesScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation("profile");

  const [step, setStep] = useState<Step>("intro");
  const [challenge, setChallenge] = useState<InitiateMfaOutput | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const messageForError = (err: unknown) => {
    if (err instanceof ApiError) {
      // código de verificação errado ou expirado
      if (err.status === 403) return t("recoveryCodes.errors.invalidCode");
      if (err.status === 429) return t("recoveryCodes.errors.rateLimited");
      return t("recoveryCodes.errors.generic");
    }

    return t("recoveryCodes.errors.network");
  };

  const handleStart = async () => {
    if (submitting) return;

    setError("");
    setSubmitting(true);

    try {
      setChallenge(await requestRecoveryCodesChallenge());
      setStep("verify");
    } catch (err) {
      setError(messageForError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (error) setError("");
  };

  const handleConfirm = async () => {
    if (code.length < CODE_LENGTH) {
      setError(t("recoveryCodes.errors.codeLength"));
      return;
    }

    if (submitting) return;

    setError("");
    setSubmitting(true);

    try {
      setCodes(await createRecoveryCodes(code));
      setStep("codes");
    } catch (err) {
      setCode("");
      setError(messageForError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = () => {
    Share.share({ message: `${t("recoveryCodes.shareTitle")}\n\n${codes.join("\n")}` }).catch(() => {});
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("recoveryCodes.title")} />

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {step === "intro" && (
          <ProfileSectionCard title={t("recoveryCodes.intro.title")}>
            <Text
              className="text-sm"
              style={{ color: theme.textSecondary, fontFamily: fonts.body, lineHeight: 20 }}
            >
              {t("recoveryCodes.intro.description")}
            </Text>
          </ProfileSectionCard>
        )}

        {step === "verify" && (
          <ProfileSectionCard title={t("recoveryCodes.verify.title")}>
            <Text
              className="text-sm"
              style={{ color: theme.textSecondary, fontFamily: fonts.body, lineHeight: 20 }}
            >
              {challenge?.useAuthenticationApp
                ? t("recoveryCodes.verify.descriptionApp")
                : t("recoveryCodes.verify.descriptionEmail")}
            </Text>

            {!!challenge?.sentTo && (
              <Text
                className="mt-2 text-base"
                style={{ color: theme.primaryText, fontFamily: fonts.heading }}
              >
                {challenge.sentTo}
              </Text>
            )}

            <View className="mt-4">
              <FormField label={t("recoveryCodes.verify.codeLabel")}>
                <OtpInput
                  value={code}
                  onChangeText={handleCodeChange}
                  length={CODE_LENGTH}
                  error={error !== ""}
                  autoFocus
                />
              </FormField>
            </View>
          </ProfileSectionCard>
        )}

        {step === "codes" && (
          <>
            <View
              className="flex-row items-start gap-3 p-3 rounded-lg mb-3"
              style={{ backgroundColor: theme.warningSubtle }}
            >
              <AlertTriangle size={20} color={theme.warningText} />
              <Text
                className="flex-1 text-sm"
                style={{ color: theme.warningText, fontFamily: fonts.body, lineHeight: 20 }}
              >
                {t("recoveryCodes.codes.warning")}
              </Text>
            </View>

            <ProfileSectionCard title={t("recoveryCodes.codes.title")}>
              {codes.map((c) => (
                <Text
                  key={c}
                  selectable
                  className="text-sm py-1"
                  style={{ color: theme.textPrimary, fontFamily: MONOSPACE }}
                >
                  {c}
                </Text>
              ))}
            </ProfileSectionCard>
          </>
        )}

        {error !== "" && (
          <Text
            accessibilityRole="alert"
            className="text-sm mb-3"
            style={{ color: theme.danger, fontFamily: fonts.body }}
          >
            {error}
          </Text>
        )}

        <View className="gap-3">
          {step === "intro" && (
            <Button title={t("recoveryCodes.intro.generate")} onPress={handleStart} disabled={submitting} loading={submitting} />
          )}

          {step === "verify" && (
            <>
              <Button title={t("recoveryCodes.verify.confirm")} onPress={handleConfirm} disabled={submitting} loading={submitting} />
              {!challenge?.useAuthenticationApp && (
                <Button
                  title={t("recoveryCodes.verify.resend")}
                  onPress={handleStart}
                  variant="outline"
                  disabled={submitting}
                />
              )}
            </>
          )}

          {step === "codes" && (
            <>
              <Button title={t("recoveryCodes.codes.save")} onPress={handleSave} />
              <Button title={t("recoveryCodes.codes.done")} onPress={() => router.back()} variant="outline" />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};
