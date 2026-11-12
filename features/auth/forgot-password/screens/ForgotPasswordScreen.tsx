import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { forgotPassword } from "@/features/auth/api/password";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Mail from "lucide-react-native/icons/mail";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export const ForgotPasswordScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  // vindo de "Alterar senha" nas configurações (context "change"), o e-mail já chega preenchido
  // e os textos são de troca de senha, não de recuperação
  const params = useLocalSearchParams<{ email?: string; context?: "change" }>();
  const isChange = params.context === "change";
  const copy = isChange ? "changePassword" : "forgotPassword";
  const [email, setEmail] = useState(params.email ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async () => {
    const trimmed = email.trim();

    if (!trimmed) {
      setError(t("passwordRecovery.errors.emailRequired"));
      return;
    }

    if (isSubmitting) return;

    setError(undefined);
    setIsSubmitting(true);

    try {
      await forgotPassword(trimmed);

      router.replace({
        pathname: "/(auth)/email-verification" as never,
        params: { email: trimmed, context: isChange ? "change" : "reset" },
      } as never);
    } catch (err) {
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
        accessibilityLabel={t("forgotPassword.backLabel")}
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
          {t(`${copy}.title`)}
        </Text>

        <Text
          className="mt-1 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t(`${copy}.subtitle`)}
        </Text>
      </View>

      <FormField label={t("forgotPassword.email")} error={error}>
        <Input
          value={email}
          onChangeText={setEmail}
          editable={!isChange}
          error={!!error}
          placeholder={t("forgotPassword.emailPlaceholder")}
          autoCapitalize="none"
          keyboardType="email-address"
          leftElement={<Mail size={20} color={theme.textMuted} />}
        />
      </FormField>

      <Button
        title={t("forgotPassword.submit")}
        onPress={handleSubmit}
        disabled={isSubmitting} loading={isSubmitting}
      />

      {!isChange && (
      <View className="flex-row justify-center mt-6">
        <Text style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t("forgotPassword.rememberPassword")}{" "}
        </Text>
        <Text
          style={{ color: theme.primary, fontFamily: fonts.body }}
          onPress={() => router.replace("/login")}
        >
          {t("forgotPassword.backToLogin")}
        </Text>
      </View>
      )}
    </KeyboardScroll>
  );
};
