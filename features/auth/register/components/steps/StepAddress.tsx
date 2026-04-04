import { useTheme } from "@/app/providers/ThemeProvider";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export type StepAddress = {
  zipCode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
};

type Props = { data: StepAddress; onChange: (data: StepAddress) => void; };

export const StepAddress = ({ data, onChange }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const set = (field: keyof StepAddress) => (value: string) => onChange({ ...data, [field]: value });

  return (
    <View>
      <Text className="text-2xl mb-1" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {t("register.step2.title")}
      </Text>

      <Text className="text-sm mb-6" style={{ color: theme.textSecondary }}>
        {t("register.step2.subtitle")}
      </Text>

      <FormField label={t("register.step2.zipCode")}>
        <Input value={data.zipCode} onChangeText={set("zipCode")} />
      </FormField>

      <FormField label={t("register.step2.street")}>
        <Input value={data.street} onChangeText={set("street")} />
      </FormField>

      <View className="flex-row gap-3">
        <View className="flex-1">
          <FormField label={t("register.step2.number")}>
            <Input value={data.number} onChangeText={set("number")} />
          </FormField>
        </View>

        <View className="flex-1">
          <FormField label={t("register.step2.neighborhood")}>
            <Input value={data.neighborhood} onChangeText={set("neighborhood")} />
          </FormField>
        </View>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-[3]">
          <FormField label={t("register.step2.city")}>
            <Input value={data.city} onChangeText={set("city")} />
          </FormField>
        </View>

        <View className="flex-1">
          <FormField label={t("register.step2.state")}>
            <Input value={data.state} onChangeText={set("state")} maxLength={2} />
          </FormField>
        </View>
      </View>
    </View>
  );
};