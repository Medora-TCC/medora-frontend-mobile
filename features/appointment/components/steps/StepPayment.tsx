import { useTheme } from "@/providers/ThemeProvider";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { FormField } from "@/shared/components/FormField";
import { InfoBanner } from "@/shared/components/InfoBanner";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import {
  maskCardNumber,
  maskCVV,
  maskExpiration,
} from "@/shared/utils/masks";

import { PaymentMethod } from "@/shared/types/payment";
import { AppointmentPaymentData } from "../../types/appointment";
import { PaymentMethodSelector } from "../PaymentMethodSelector";

type Props = {
  data: AppointmentPaymentData;
  onChange: (data: AppointmentPaymentData) => void;
  errors: Record<string, string>;
};

export const StepPayment = ({ data, onChange, errors }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  const setField =
    <K extends keyof AppointmentPaymentData>(field: K) =>
    (value: AppointmentPaymentData[K]) =>
      onChange({ ...data, [field]: value });

  return (
    <View>
      <Text
        className="text-2xl mb-1"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {t("appointment.payment.title")}
      </Text>

      <Text className="text-sm mb-6" style={{ color: theme.textSecondary }}>
        {t("appointment.payment.subtitle")}
      </Text>

      <PaymentMethodSelector
        value={data.paymentMethod}
        onChange={setField("paymentMethod")}
      />

      {data.paymentMethod === PaymentMethod.CARD && (
        <View className="mt-4">
          <FormField
            label={t("appointment.payment.cardNumber")}
            error={errors.cardNumber}
          >
            <Input
              value={data.cardNumber}
              onChangeText={(v) => setField("cardNumber")(maskCardNumber(v))}
              keyboardType="numeric"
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
                />
              </FormField>
            </View>
          </View>
        </View>
      )}

      {data.paymentMethod === PaymentMethod.PIX && (
        <InfoBanner text={t("appointment.payment.pixInfo")} />
      )}
    </View>
  );
};
