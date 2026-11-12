import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { forgotPassword, type ResetCodeProblem } from "@/features/auth/api/password";
import {
  resendVerificationEmail,
  verifyEmail,
  verifyEmailProblem,
} from "@/features/auth/api/register";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { OtpInput } from "@/shared/components/OtpInput";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import MailCheck from "lucide-react-native/icons/mail-check";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

const CODE_LENGTH = 6;

type Params = {
  email?: string;
  userId?: string;
  // change: troca de senha logado; segue o mesmo caminho do reset com outros textos
  context?: "register" | "reset" | "change";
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
  const { email, userId, context = "register", codeProblem } = useLocalSearchParams<Params>();
  const { signIn } = useAuth();
  const isRecovery = context !== "register";

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>(
    codeProblem ? t(CODE_PROBLEM_MESSAGE[codeProblem]) : undefined,
  );
  const [notice, setNotice] = useState<string | undefined>();
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const messageForRequestError = (err: unknown) =>
    err instanceof ApiError
      ? t(err.status === 429 ? "passwordRecovery.errors.rateLimited" : "passwordRecovery.errors.generic")
      : t("passwordRecovery.errors.network");

  const titleKey =
    context === "change"
      ? "changePassword.verifyTitle"
      : context === "reset"
        ? "emailVerification.titleReset"
        : "emailVerification.titleRegister";

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (error) {
      setError(undefined);
    }
  };

  const handleVerify = async () => {
    if (isVerifying) return;

    if (code.length < CODE_LENGTH) {
      setError(t("emailVerification.codeError"));
      return;
    }

    if (isRecovery) {
      router.replace({
        pathname: "/reset-password" as never,
        params: { email, code, context },
      } as never);
      return;
    }

    if (!userId) {
      router.replace("/login");
      return;
    }

    setIsVerifying(true);

    try {
      await verifyEmail(userId, code);
      signIn();
      router.replace("/(onboarding)/welcome" as never);
    } catch (err) {
      const problem = verifyEmailProblem(err);

      setError(
        problem === "wrong"
          ? t("passwordRecovery.errors.wrongCode")
          : problem === "expired"
            ? t("passwordRecovery.errors.expiredCode")
            : messageForRequestError(err),
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const identifier = isRecovery ? email : userId ?? email;

    if (!identifier || isResending) return;

    setError(undefined);
    setNotice(undefined);
    setIsResending(true);

    try {
      await (isRecovery ? forgotPassword(identifier) : resendVerificationEmail(identifier));
      setCode("");
      setNotice(t("passwordRecovery.resent"));
    } catch (err) {
      setError(messageForRequestError(err));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardScroll
      centered
      style={{ backgroundColor: theme.surfaceAlt }}
      contentContainerStyle={{ paddingHorizontal: 16 }}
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
          disabled={isVerifying} loading={isVerifying}
        />
        {/* logado, trocando a senha: cancelar volta para as configurações em vez de ir ao login */}
        <Button
          title={t(context === "change" ? "changePassword.cancel" : "emailVerification.backToLogin")}
          onPress={() => (context === "change" ? router.back() : router.replace("/login"))}
          variant="outline"
        />
      </View>
    </KeyboardScroll>
  );
};
