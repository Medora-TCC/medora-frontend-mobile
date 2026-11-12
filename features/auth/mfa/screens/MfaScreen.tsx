import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { useTheme } from "@/providers/ThemeProvider";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import {
  initiateMfa,
  MfaSessionExpiredError,
  verifyMfa,
  verifyRecoveryCode,
  type InitiateMfaOutput,
} from "@/features/auth/api/mfa";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { Checkbox } from "@/shared/components/Checkbox";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Loading } from "@/shared/components/Loading";
import { OtpInput } from "@/shared/components/OtpInput";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import ShieldCheck from "lucide-react-native/icons/shield-check";

const CODE_LENGTH = 6;

export const MfaScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const { signIn } = useAuth();

  const [challenge, setChallenge] = useState<InitiateMfaOutput | null>(null);
  const [code, setCode] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [bannerError, setBannerError] = useState("");

  const backToLogin = useCallback(
    (reason?: string) => {
      router.replace({
        pathname: "/(auth)/login",
        params: reason ? { authError: reason } : undefined,
      });
    },
    [router],
  );

  const messageForError = (error: unknown) => {
    if (error instanceof ApiError) {
      if (error.status === 403) return t("mfa.errors.invalidCode");
      if (error.status === 401) return t("mfa.errors.codeExpired");
      if (error.status === 429) return t("mfa.errors.rateLimited");
      if (error.status === 400 && recoveryMode) return t("mfa.errors.invalidRecoveryCode");
      return t("mfa.errors.generic");
    }

    return t("mfa.errors.network");
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const output = await initiateMfa();
        if (active) setChallenge(output);
      } catch (error) {
        if (!active) return;

        if (error instanceof MfaSessionExpiredError) {
          backToLogin("mfaExpired");
          return;
        }

        setBannerError(messageForError(error));
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backToLogin]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (fieldError) setFieldError(undefined);
    if (bannerError) setBannerError("");
  };

  const handleRecoveryCodeChange = (next: string) => {
    setRecoveryCode(next);
    if (fieldError) setFieldError(undefined);
    if (bannerError) setBannerError("");
  };

  const toggleRecoveryMode = () => {
    setRecoveryMode((current) => !current);
    setCode("");
    setRecoveryCode("");
    setFieldError(undefined);
    setBannerError("");
  };

  const handleVerifyRecoveryCode = async () => {
    const trimmed = recoveryCode.trim();

    if (trimmed === "") {
      setFieldError(t("mfa.errors.recoveryCodeRequired"));
      return;
    }

    if (isVerifying) return;

    setBannerError("");
    setIsVerifying(true);

    try {
      await verifyRecoveryCode(trimmed);

      signIn();
      router.replace("/(onboarding)/welcome" as never);
    } catch (error) {
      if (error instanceof MfaSessionExpiredError) {
        backToLogin("mfaExpired");
        return;
      }

      setBannerError(messageForError(error));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerify = async () => {
    if (recoveryMode) {
      await handleVerifyRecoveryCode();
      return;
    }

    if (code.length < CODE_LENGTH) {
      setFieldError(t("mfa.errors.codeLength"));
      return;
    }

    if (isVerifying) return;

    setBannerError("");
    setIsVerifying(true);

    try {
      await verifyMfa(code, rememberDevice);

      signIn();
      router.replace("/(onboarding)/welcome" as never);
    } catch (error) {
      if (error instanceof MfaSessionExpiredError) {
        backToLogin("mfaExpired");
        return;
      }

      setCode("");
      setBannerError(messageForError(error));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (isResending) return;

    setBannerError("");
    setIsResending(true);

    try {
      setChallenge(await initiateMfa());
    } catch (error) {
      if (error instanceof MfaSessionExpiredError) {
        backToLogin("mfaExpired");
        return;
      }

      setBannerError(messageForError(error));
    } finally {
      setIsResending(false);
    }
  };

  const usesAuthenticatorApp = challenge?.useAuthenticationApp === true;

  return (
    <KeyboardScroll
      centered
      style={{ backgroundColor: theme.surfaceAlt }}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("mfa.backLabel")}
        className="absolute left-4 top-12 z-10 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
        onPress={() => backToLogin()}
      >
        <ArrowLeft size={20} color={theme.textPrimary} />
      </Pressable>

      <View className="flex-1 items-center justify-center">
        <View
          className="h-24 w-24 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.primarySubtle }}
        >
          <ShieldCheck size={48} color={theme.primary} strokeWidth={1.5} />
        </View>

        <Text
          className="mt-6 text-2xl text-center"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("mfa.title")}
        </Text>

        {challenge === null && !recoveryMode ? (
          <View className="mt-6 items-center">
            <Loading />
          </View>
        ) : (
          <Text
            className="mt-2 text-sm text-center px-2"
            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
          >
            {recoveryMode
              ? t("mfa.descriptionRecovery")
              : usesAuthenticatorApp
                ? t("mfa.descriptionApp")
                : t("mfa.descriptionEmail")}
          </Text>
        )}

        {challenge?.sentTo && !recoveryMode ? (
          <Text
            className="mt-3 text-base"
            style={{ color: theme.primaryText, fontFamily: fonts.heading }}
          >
            {challenge.sentTo}
          </Text>
        ) : null}

        {bannerError !== "" && (
          <View
            accessibilityRole="alert"
            className="mt-6 w-full rounded-lg border p-3"
            style={{ backgroundColor: theme.dangerSubtle, borderColor: theme.danger }}
          >
            <Text
              className="text-sm text-center"
              style={{ color: theme.dangerText, fontFamily: fonts.body }}
            >
              {bannerError}
            </Text>
          </View>
        )}

        {recoveryMode ? (
          <View className="w-full mt-8">
            <FormField label={t("mfa.recoveryCodeLabel")} error={fieldError}>
              <Input
                value={recoveryCode}
                onChangeText={handleRecoveryCodeChange}
                placeholder={t("mfa.recoveryCodePlaceholder")}
                autoCapitalize="none"
                autoCorrect={false}
                error={!!fieldError || bannerError !== ""}
                onSubmitEditing={handleVerify}
                autoFocus
              />
            </FormField>
          </View>
        ) : (
          <>
            <View className="w-full mt-8">
              <FormField label={t("mfa.codeLabel")} error={fieldError}>
                <OtpInput
                  value={code}
                  onChangeText={handleCodeChange}
                  length={CODE_LENGTH}
                  error={!!fieldError || bannerError !== ""}
                  autoFocus
                />
              </FormField>
            </View>

            <View className="w-full">
              <Checkbox checked={rememberDevice} onChange={setRememberDevice}>
                {t("mfa.rememberDevice")}
              </Checkbox>
            </View>
          </>
        )}

        {!recoveryMode && !usesAuthenticatorApp && challenge !== null && (
          <Pressable onPress={handleResend} className="mt-4" disabled={isResending}>
            <Text
              className="text-sm"
              style={{
                color: theme.primary,
                fontFamily: fonts.body,
                opacity: isResending ? 0.5 : 1,
              }}
            >
              {t("mfa.resend")}
            </Text>
          </Pressable>
        )}

        <Pressable onPress={toggleRecoveryMode} className="mt-4" disabled={isVerifying}>
          <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
            {recoveryMode ? t("mfa.useVerificationCode") : t("mfa.useRecoveryCode")}
          </Text>
        </Pressable>
      </View>

      <View className="w-full gap-3">
        <Button
          title={t("mfa.verify")}
          onPress={handleVerify}
          disabled={isVerifying || (!recoveryMode && challenge === null)} loading={isVerifying}
        />
        <Button
          title={t("mfa.backToLogin")}
          onPress={() => backToLogin()}
          variant="outline"
        />
      </View>
    </KeyboardScroll>
  );
};
