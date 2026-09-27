import { forgotPassword, type ResetCodeProblem } from "@/features/auth/api/password";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { OtpInput } from "@/shared/components/OtpInput";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, MailCheck } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

const CODE_LENGTH = 6;

type Params = {
  email?: string;
  context?: "register" | "reset";
  codeProblem?: ResetCodeProblem;
};

const CODE_PROBLEM_MESSAGE: Record<ResetCodeProblem, string> = {
  wrong: "passwordRecovery.errors.wrongCode",
  expired: "passwordRecovery.errors.expiredCode",
};

export const EmailVerificationScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");
  const { email, context = "register", codeProblem } = useLocalSearchParams<Params>();

  const [code, setCode] = useState(context === "reset" ? "" : "123456");
  const [error, setError] = useState<string | undefined>(
    codeProblem ? t(CODE_PROBLEM_MESSAGE[codeProblem]) : undefined,
  );
  const [notice, setNotice] = useState<string | undefined>();
  const [isResending, setIsResending] = useState(false);

  const titleKey =
    context === "reset"
      ? "emailVerification.titleReset"
      : "emailVerification.titleRegister";

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (error) {
      setError(undefined);
    }
  };

  const handleVerify = () => {
    if (code.length < CODE_LENGTH) {
      setError(t("emailVerification.codeError"));
      return;
    }

    if (context === "reset") {
      router.replace({
        pathname: "/reset-password" as never,
        params: { email, code },
      } as never);
      return;
    }

    // DEMO: registro cai logado na home (reverter p/ "/login" depois do vídeo)
    router.replace("/(home)/home");
  };

  const handleResend = async () => {
    // TODO: reenvio do cadastro (resend-email) entra junto com a integração do cadastro
    if (context !== "reset" || !email || isResending) return;

    setError(undefined);
    setNotice(undefined);
    setIsResending(true);

    try {
      await forgotPassword(email);
      setCode("");
      setNotice(t("passwordRecovery.resent"));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? t(err.status === 429 ? "passwordRecovery.errors.rateLimited" : "passwordRecovery.errors.generic")
          : t("passwordRecovery.errors.network"),
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <View
      className="flex-1 px-4 pb-6"
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("emailVerification.backLabel")}
        className="absolute left-4 top-12 z-10 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
        onPress={() => router.back()}
      >
        <ArrowLeft size={20} color={theme.textPrimary} />
      </Pressable>

      <View className="flex-1 items-center justify-center">
        <View
          className="h-24 w-24 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.primarySubtle }}
        >
          <MailCheck size={48} color={theme.primary} strokeWidth={1.5} />
        </View>

        <Text
          className="mt-6 text-2xl text-center"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t(titleKey)}
        </Text>

        <Text
          className="mt-2 text-sm text-center px-2"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("emailVerification.description")}
        </Text>

        {email ? (
          <Text
            className="mt-3 text-base"
            style={{ color: theme.primaryText, fontFamily: fonts.heading }}
          >
            {email}
          </Text>
        ) : null}

        <View className="w-full mt-8">
          <FormField label={t("emailVerification.codeLabel")} error={error}>
            <OtpInput
              value={code}
              onChangeText={handleCodeChange}
              length={CODE_LENGTH}
              error={!!error}
              autoFocus
            />
          </FormField>
        </View>

        {notice ? (
          <Text
            className="mt-2 text-sm text-center"
            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
          >
            {notice}
          </Text>
        ) : null}

        <Pressable onPress={handleResend} disabled={isResending} className="mt-2">
          <Text
            className="text-sm"
            style={{ color: theme.primary, fontFamily: fonts.body }}
          >
            {t("emailVerification.resend")}
          </Text>
        </Pressable>
      </View>

      <View className="w-full gap-3">
        <Button
          title={t("emailVerification.verify")}
          onPress={handleVerify}
        />
        <Button
          title={t("emailVerification.backToLogin")}
          onPress={() => router.replace("/login")}
          variant="outline"
        />
      </View>
    </View>
  );
};
