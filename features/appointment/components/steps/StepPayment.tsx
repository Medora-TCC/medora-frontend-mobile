import { useTheme } from "@/providers/ThemeProvider";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { FormField } from "@/shared/components/FormField";
import { InfoBanner } from "@/shared/components/InfoBanner";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import {
  maskCardNumber,
  maskCPF,
  maskCVV,
  maskExpiration,
} from "@/shared/utils/masks";

import { AppointmentPaymentData } from "../../types/appointment";
import { AppointmentSummary, AppointmentSummaryCard } from "../AppointmentSummaryCard";

type Props = {
  data: AppointmentPaymentData;
  onChange: (data: AppointmentPaymentData) => void;
  errors: Record<string, string>;
  summary?: AppointmentSummary;
};

export const StepPayment = ({ data, onChange, errors, summary }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  const setField =
    <K extends keyof AppointmentPaymentData>(field: K) =>
    (value: AppointmentPaymentData[K]) =>
      onChange({ ...data, [field]: value });

  return (
    <View>
      {summary && <AppointmentSummaryCard summary={summary} />}

      <Text
        className="text-2xl mb-1"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {t("appointment.payment.title")}
      </Text>

      <Text className="text-sm mb-4" style={{ color: theme.textSecondary }}>
        {t("appointment.payment.subtitle")}
      </Text>

      <InfoBanner text={t("appointment.payment.chargeInfo")} />

      <View className="mt-4">
        <FormField
          label={t("appointment.payment.cardNumber")}
          error={errors.cardNumber}
        >
          <Input
            value={data.cardNumber}
            onChangeText={(v) => setField("cardNumber")(maskCardNumber(v))}
            keyboardType="numeric"
            autoComplete="cc-number"
          />
        </FormField>

        <FormField
          label={t("appointment.payment.cardHolder")}
          error={errors.cardHolder}
        >
          <Input
            value={data.cardHolder}
            onChangeText={setField("cardHolder")}
            autoCapitalize="characters"
            autoComplete="cc-name"
          />
        </FormField>

        <FormField
          label={t("appointment.payment.cardholderCpf")}
          error={errors.cardholderCpf}
        >
          <Input
            value={data.cardholderCpf}
            onChangeText={(v) => setField("cardholderCpf")(maskCPF(v))}
            keyboardType="numeric"
          />
        </FormField>

        <View className="flex-row gap-2">
          <View className="flex-1">
            <FormField
              label={t("appointment.payment.expiration")}
              error={errors.expirationDate}
            >
              <Input
                value={data.expirationDate}
                onChangeText={(v) => setField("expirationDate")(maskExpiration(v))}
                keyboardType="numeric"
                autoComplete="cc-exp"
              />
            </FormField>
          </View>

          <View className="flex-1">
            <FormField
              label={t("appointment.payment.cvv")}
              error={errors.cvv}
            >
              <Input
                value={data.cvv}
                onChangeText={(v) => setField("cvv")(maskCVV(v))}
                keyboardType="numeric"
                secureTextEntry
                autoComplete="cc-csc"
              />
            </FormField>
          </View>
        </View>
      </View>
    </View>
  );
};
