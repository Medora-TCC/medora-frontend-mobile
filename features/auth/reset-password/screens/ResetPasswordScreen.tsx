import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { resetCodeProblem, resetPassword } from "@/features/auth/api/password";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { PasswordToggle } from "@/shared/components/PasswordToggle";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import KeyRound from "lucide-react-native/icons/key-round";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export const ResetPasswordScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");
  const { email, code, context } = useLocalSearchParams<{ email?: string; code?: string; context?: "reset" | "change" }>();
  const isChange = context === "change";
  const copy = isChange ? "changePassword" : "resetPassword";
  const { signOut } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    if (password.length < 8) {
      return t("register.errors.passwordTooShort");
    }
    if (password !== confirmPassword) {
      return t("register.errors.passwordMismatch");
    }
    return undefined;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!email || !code) {
      router.replace("/forgot-password");
      return;
    }

    if (isSubmitting) return;

    setError(undefined);
    setIsSubmitting(true);

    try {
      await resetPassword({ email, code, newPassword: password });

      // o backend derruba todas as sessões ao trocar a senha; logado, sai daqui também
      // para o login avisar o motivo em vez de parecer que a conta caiu sozinha
      if (isChange) await signOut().catch(() => undefined);

      router.replace({
        pathname: "/login" as never,
        params: { notice: isChange ? "passwordChanged" : "passwordReset" },
      } as never);
    } catch (err) {
      const problem = resetCodeProblem(err);

      if (problem) {
        router.replace({
          pathname: "/(auth)/email-verification" as never,
          params: { email, context: context ?? "reset", codeProblem: problem },
        } as never);
        return;
      }

      setError(
        err instanceof ApiError
          ? t(err.status === 429 ? "passwordRecovery.errors.rateLimited" : "passwordRecovery.errors.generic")
          : t("passwordRecovery.errors.network"),
      );
    } finally {
      setIsSubmitting(false);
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
        accessibilityLabel={t("resetPassword.backLabel")}
        className="absolute left-4 top-12 z-10 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
        onPress={() => router.back()}
      >
        <ArrowLeft size={20} color={theme.textPrimary} />
      </Pressable>

      <View className="items-center mb-8">
        <Logo size={50} />

        <Text
          className="mt-4 text-2xl"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t(`${copy}.newTitle`)}
        </Text>

        <Text
          className="mt-1 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t(`${copy}.newSubtitle`)}
        </Text>
      </View>

      <FormField label={t("resetPassword.newPassword")}>
        <Input
          value={password}
          onChangeText={setPassword}
          placeholder={t("resetPassword.passwordPlaceholder")}
          secureTextEntry={!showPassword}
          leftElement={<KeyRound size={20} color={theme.textMuted} />}
          rightElement={
            <PasswordToggle
              isVisible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          }
        />
      </FormField>

      <FormField label={t("resetPassword.confirmPassword")} error={error}>
        <Input
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder={t("resetPassword.confirmPlaceholder")}
          secureTextEntry={!showConfirm}
          error={!!error}
          leftElement={<KeyRound size={20} color={theme.textMuted} />}
          rightElement={
            <PasswordToggle
              isVisible={showConfirm}
              onToggle={() => setShowConfirm((prev) => !prev)}
            />
          }
        />
      </FormField>

      <Button
        title={t("resetPassword.submit")}
        onPress={handleSubmit}
        disabled={isSubmitting} loading={isSubmitting}
      />
    </KeyboardScroll>
  );
};
