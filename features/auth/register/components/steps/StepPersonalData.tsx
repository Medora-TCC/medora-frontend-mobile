import { useTheme } from "@/providers/ThemeProvider";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import { maskCPF, maskDate, maskPhone } from "@/shared/utils/masks";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export type StepPersonalData = {
  fullName: string;
  cpf: string;
  birthDate: string;
  telephone: string;
};

type Props = {
  data: StepPersonalData;
  onChange: (data: StepPersonalData) => void;
  errors?: Partial<Record<keyof StepPersonalData, string>>;
  onBlurField?: (field: keyof StepPersonalData) => void;
};

export const StepPersonalData = ({ data, onChange, errors = {}, onBlurField, }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const set =
    (field: keyof StepPersonalData) =>
    (value: string) => onChange({ ...data, [field]: value });

  return (
    <View>
      <Text className="text-2xl mb-1" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {t("register.step1.title")}
      </Text>

      <Text className="text-sm mb-6" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
        {t("register.step1.subtitle")}
      </Text>

      <FormField label={t("register.step1.fullName")} error={errors.fullName}>
        <Input
          value={data.fullName}
          onChangeText={set("fullName")}
          onBlur={() => onBlurField?.("fullName")}
        />
      </FormField>

      <FormField label={t("register.step1.cpf")} error={errors.cpf}>
        <Input
          value={data.cpf}
          onChangeText={(v) => set("cpf")(maskCPF(v))}
          keyboardType="numeric"
          onBlur={() => onBlurField?.("cpf")}
        />
      </FormField>

      <FormField label={t("register.step1.birthDate")} error={errors.birthDate}>
        <Input
          value={data.birthDate}
          onChangeText={(v) => set("birthDate")(maskDate(v))}
          onBlur={() => onBlurField?.("birthDate")}
          keyboardType="number-pad"
        />
      </FormField>

      <FormField label={t("register.step1.telephone")} error={errors.telephone}>
        <Input
          value={data.telephone}
          onChangeText={(v) => set("telephone")(maskPhone(v))}
          keyboardType="phone-pad"
          onBlur={() => onBlurField?.("telephone")}
        />
      </FormField>
    </View>
  );
};