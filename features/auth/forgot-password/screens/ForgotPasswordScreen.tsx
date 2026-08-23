import { useTheme } from "@/providers/ThemeProvider";
import { ensureHitSlop } from "@/shared/a11y/touchTarget";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { ArrowLeft, Mail } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export const ForgotPasswordScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const [email, setEmail] = useState("");

  const handleSubmit = () => {
    router.replace({
      pathname: "/(auth)/email-verification" as never,
      params: { email, context: "reset" },
    } as never);
  };

  return (
    <View
      className="flex-1 px-4 justify-center"
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("forgotPassword.backLabel")}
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
          {t("forgotPassword.title")}
        </Text>

        <Text
          className="mt-1 text-sm text-center"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("forgotPassword.subtitle")}
        </Text>
      </View>

      <FormField label={t("forgotPassword.email")}>
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder={t("forgotPassword.emailPlaceholder")}
          autoCapitalize="none"
          keyboardType="email-address"
          leftElement={<Mail size={20} color={theme.textMuted} />}
        />
      </FormField>

      <Button title={t("forgotPassword.submit")} onPress={handleSubmit} />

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
    </View>
  );
};
