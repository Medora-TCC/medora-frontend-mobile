import { PasswordToggle } from "@/shared/components/PasswordToggle";
import { useTheme } from "@/providers/ThemeProvider";
import { ensureHitSlop } from "@/shared/a11y/touchTarget";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { ArrowLeft, KeyRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export const ResetPasswordScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const validate = () => {
    if (password.length < 8) {
      return t("register.errors.passwordTooShort");
    }
    if (password !== confirmPassword) {
      return t("register.errors.passwordMismatch");
    }
    return undefined;
  };

  const handleSubmit = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(undefined);
    router.replace("/login");
  };

  return (
    <View
      className="flex-1 px-4 justify-center"
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("resetPassword.backLabel")}
        className="absolute left-4 top-12 z-10 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
        hitSlop={ensureHitSlop(40, 40)}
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
          {t("resetPassword.title")}
        </Text>

        <Text
          className="mt-1 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("resetPassword.subtitle")}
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

      <Button title={t("resetPassword.submit")} onPress={handleSubmit} />
    </View>
  );
};
