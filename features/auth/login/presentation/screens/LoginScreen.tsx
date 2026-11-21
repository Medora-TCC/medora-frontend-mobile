import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { useTheme } from "@/providers/ThemeProvider";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, Text, View } from "react-native";

import { login } from "@/features/auth/api/auth";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ApiError } from "@/shared/api/http";
import { peekLogoutReason, setLogoutReason, type LogoutReason } from "@/shared/auth/logoutReason";
import { useLoginAttempts } from "@/shared/auth/useLoginAttempts";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { PasswordToggle } from "@/shared/components/PasswordToggle";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import KeyRound from "lucide-react-native/icons/key-round";
import Mail from "lucide-react-native/icons/mail";

export const LoginScreen = () => {
  const router = useRouter();

  const theme = useTheme();
  const { t } = useTranslation("auth");

  const { signIn } = useAuth();

  const { authError, notice } = useLocalSearchParams<{ authError?: string; notice?: string }>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // por que caiu no login sem pedir (inatividade, sessão encerrada): mostrado uma vez ao abrir a tela
  const [logoutReason] = useState<LogoutReason | null>(peekLogoutReason);

  useEffect(() => {
    setLogoutReason(null);
  }, []);

  const { locked, registerFailure, registerSuccess } = useLoginAttempts();

  useEffect(() => {
    if (authError === "mfaExpired") setErrorMessage(t("mfa.errors.expired"));
  }, [authError, t]);

  const messageForError = (error: unknown) => {
    if (error instanceof ApiError) {
      if (error.status === 401) return t("login.errors.invalidCredentials");
      if (error.status === 403 && (error.body as { type?: string } | null)?.type === "account_inactive") {
        return t("login.errors.inactive");
      }
      if (error.status === 429) return t("login.errors.rateLimited");
      return t("login.errors.generic");
    }

    return t("login.errors.network");
  };

  const handleSubmit = async () => {
    if (locked) {
      Alert.alert(t("login.locked.title"), t("login.locked.message"));
      return;
    }

    if (isSubmitting) return;

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await login({ email: email.trim(), password });

      if (result.kind === "mfaRequired") {
        registerSuccess();
        router.push("/(auth)/mfa");
        return;
      }

      registerSuccess();
      signIn();
      router.replace("/(onboarding)/welcome" as never);
    } catch (error) {
      registerFailure();
      setErrorMessage(messageForError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardScroll
      centered
      style={{ backgroundColor: theme.surfaceAlt }}
      contentContainerStyle={{ paddingHorizontal: 16 }}>
      <View className="items-center mb-8">
        <Logo size={50} />

        <Text
          className="mt-4 text-2xl"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
          {t("login.title")}
        </Text>

        <Text
          className="mt-1 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t("login.subtitle")}
        </Text>
      </View>

      {logoutReason && !notice && errorMessage === "" && (
        <View
          accessibilityRole="alert"
          className="mb-4 rounded-lg border p-3"
          style={{ backgroundColor: theme.warningSubtle, borderColor: theme.warning }}
        >
          <Text
            className="text-sm text-center"
            style={{ color: theme.warningText, fontFamily: fonts.bodySemiBold }}
          >
            {t(`login.logout.${logoutReason}.title`)}
          </Text>
          <Text
            className="mt-1 text-sm text-center"
            style={{ color: theme.warningText, fontFamily: fonts.body }}
          >
            {t(`login.logout.${logoutReason}.message`)}
          </Text>
        </View>
      )}

      {(notice === "passwordReset" || notice === "passwordChanged") && errorMessage === "" && (
        <View
          accessibilityRole="alert"
          className="mb-4 rounded-lg border p-3"
          style={{ backgroundColor: theme.primarySubtle, borderColor: theme.primary }}
        >
          <Text
            className="text-sm text-center"
            style={{ color: theme.primaryText, fontFamily: fonts.body }}
          >
            {t(notice === "passwordChanged" ? "passwordRecovery.changed" : "passwordRecovery.success")}
          </Text>
        </View>
      )}

      {errorMessage !== "" && (
        <View
          accessibilityRole="alert"
          className="mb-4 rounded-lg border p-3"
          style={{ backgroundColor: theme.dangerSubtle, borderColor: theme.danger }}
        >
          <Text
            className="text-sm text-center"
            style={{ color: theme.dangerText, fontFamily: fonts.body }}
          >
            {errorMessage}
          </Text>
        </View>
      )}

      <FormField label={t("login.email")}>
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder={t("login.emailPlaceholder")}
          autoCapitalize="none"
          keyboardType="email-address"
          leftElement={<Mail size={20} color={theme.textMuted} />}
        />
      </FormField>

      <FormField label={t("login.password")}>
        <Input
          value={password}
          onChangeText={setPassword}
          placeholder={t("login.passwordPlaceholder")}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          leftElement={
            <KeyRound size={20} color={theme.textMuted} />
          }
          rightElement={
            <PasswordToggle
              isVisible={showPassword}
              onToggle={() => setShowPassword(prev => !prev)}
            />
          }
        />
      </FormField>

      <Pressable
        className="items-end mb-4"
        onPress={() => router.push("/forgot-password")}
      >
        <Text
          className="text-sm"
          style={{ color: theme.primary, fontFamily: fonts.body }}
        >
          {t("login.forgot")}
        </Text>
      </Pressable>

      <Button
        title={t("login.submit")}
        onPress={handleSubmit}
        disabled={isSubmitting || locked} loading={isSubmitting}
      />

      <View className="flex-row justify-center mt-6">
        <Text style={{ color: theme.textSecondary }}>
          {t("login.noAccount")}{" "}
        </Text>
        <Text style={{ color: theme.primary }} onPress={() => { router.replace("/register"); }}>
          {t("login.register")}
        </Text>
      </View>
    </KeyboardScroll>
  );
};
