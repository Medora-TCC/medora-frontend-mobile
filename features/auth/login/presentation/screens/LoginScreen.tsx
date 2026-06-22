import { useTheme } from "@/providers/ThemeProvider";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, Text, View } from "react-native";

import { ensureHitSlop } from "@/shared/a11y/touchTarget";
import { useLoginAttempts } from "@/shared/auth/useLoginAttempts";
import { PasswordToggle } from "@/shared/components/PasswordToggle";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Logo } from "@/shared/components/Logo";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { ArrowLeft, KeyRound, Mail } from "lucide-react-native";
import { SocialButton } from "../components/SocialButton";

export const LoginScreen = () => {
  const router = useRouter();

  const theme = useTheme();
  const { t } = useTranslation("auth");
  const { t: tCommon } = useTranslation("common");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { locked, registerFailure, registerSuccess } = useLoginAttempts();

  const handleSubmit = async () => {
    if (locked) {
      Alert.alert(t("login.locked.title"), t("login.locked.message"));
      return;
    }

    try {
      // TODO: integrar com o serviço de login real
      // const result = await loginService({ email, password });
      // if (!result.ok) throw new Error("invalid credentials");
      registerSuccess();
      // router.replace("/home");
    } catch {
      registerFailure();
    }
  };

  return (
    <View
      className="flex-1 px-4 justify-center"
      style={{ backgroundColor: theme.surfaceAlt }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tCommon("a11y.back")}
        className="absolute left-4 top-12 z-10 h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
        hitSlop={ensureHitSlop(40, 40)}
        onPress={() => { router.replace("/home"); }}
      >
        <ArrowLeft size={20} color={theme.textPrimary} />
      </Pressable>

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

      <FormField label={t("login.email")}>
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder={t("login.emailPlaceholder")}
          leftElement={<Mail size={20} color={theme.textMuted} />}
        />
      </FormField>

      <FormField label={t("login.password")}>
        <Input
          value={password}
          onChangeText={setPassword}
          placeholder={t("login.passwordPlaceholder")}
          secureTextEntry={!showPassword}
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

      {
        // TODO: Depois de adicionar a home, descomentar
      }
      <Button title={t("login.submit")} onPress={handleSubmit} />

      <Text
        className="text-center my-4 text-sm"
        style={{ color: theme.textMuted }}
      >
        {t("login.or")}
      </Text>

      {
        // TODO: Implementar lógica de Login com redes sociais?
        // TODO 2: E vai ter login com redes sociais? 
      }
      <View className="flex-row gap-3">
        <SocialButton title="Google" icon={<View />} onPress={() => { }} />
        <SocialButton title="Apple" icon={<View />} onPress={() => { }} />
      </View>

      <View className="flex-row justify-center mt-6">
        <Text style={{ color: theme.textSecondary }}>
          {t("login.noAccount")}{" "}
        </Text>
        <Text style={{ color: theme.primary }} onPress={() => { router.replace("/register"); }}>
          {t("login.register")}
        </Text>
      </View>
    </View>
  );
};