import { useTheme } from "@/providers/ThemeProvider";
import { FormField } from "@/shared/components/FormField";
import { InlineLink } from "@/shared/components/InlineLink";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { PasswordToggle } from "../../../shared/components/PasswordToggle";
import { TermsCheckbox } from "../TermsCheckbox";

export type StepAccess = {
  email: string;
  password: string;
  confirmPassword: string;
  healthInsurance: string;
  acceptedTerms: boolean;
};

type Props = {
  data: StepAccess;
  onChange: (data: StepAccess) => void;
  errors?: Partial<Record<keyof StepAccess, string>>;
};

export const StepAccess = ({ data, onChange, errors = {} }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("auth");
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const setString =
    (field: keyof StepAccess) =>
    (value: string) => onChange({ ...data, [field]: value });

  const setBoolean =
    (field: keyof StepAccess) =>
    (value: boolean) => onChange({ ...data, [field]: value });

  const renderTermsText = (text: string, onTermsPress: () => void, onPrivacyPress: () => void): React.ReactNode => {
    const TAG_PATTERN = /(<terms>.*?<\/terms>|<privacy>.*?<\/privacy>)/g;

    return text.split(TAG_PATTERN).map((part, i) => {
      const termsMatch = new RegExp(/^<terms>(.*?)<\/terms>$/).exec(part);
      const privacyMatch = new RegExp(/^<privacy>(.*?)<\/privacy>$/).exec(part);

      if (termsMatch) return <InlineLink key={i} onPress={onTermsPress}>{termsMatch[1]}</InlineLink>;
      if (privacyMatch) return <InlineLink key={i} onPress={onPrivacyPress}>{privacyMatch[1]}</InlineLink>;
      return <Text key={i}>{part}</Text>;
    });
  };

  return (
    <View>
      <Text className="text-2xl mb-1" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {t("register.step3.title")}
      </Text>

      <Text className="text-sm mb-6" style={{ color: theme.textSecondary }}>
        {t("register.step3.subtitle")}
      </Text>

      <FormField label={t("register.step3.email")} error={errors.email}>
        <Input
          value={data.email}
          onChangeText={setString("email")}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </FormField>

      <FormField label={t("register.step3.password")} error={errors.password}>
        <Input
          value={data.password}
          onChangeText={setString("password")}
          secureTextEntry={!showPassword}
          rightElement={ <PasswordToggle isVisible={showPassword} onToggle={() => setShowPassword((p) => !p)} /> }
        />
      </FormField>

      <FormField label={t("register.step3.confirmPassword")} error={errors.confirmPassword}>
        <Input
          value={data.confirmPassword}
          onChangeText={setString("confirmPassword")}
          secureTextEntry={!showConfirm}
          rightElement={ <PasswordToggle isVisible={showConfirm} onToggle={() => setShowConfirm((p) => !p)} /> }
        />
      </FormField>

      <FormField label={t("register.step3.healthInsurance")} error={errors.healthInsurance}>
        <Input value={data.healthInsurance} onChangeText={setString("healthInsurance")} />
      </FormField>

      <TermsCheckbox checked={data.acceptedTerms} onChange={setBoolean("acceptedTerms")} error={errors.acceptedTerms}>
        {renderTermsText(
          t("register.step3.terms.prefix"),
          () => router.push("/terms"),
          () => router.push("/privacy")
        )}
      </TermsCheckbox>
    </View>
  );
};