import { SegmentedSelector } from "@/shared/components/SegmentedSelector";
import { useTranslation } from "react-i18next";

import { PaymentMethod } from "@/shared/types/payment";

type Props = {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
};

export const PaymentMethodSelector = ({ value, onChange }: Props) => {
  const { t } = useTranslation("appointments");

  return (
    <SegmentedSelector
      value={value}
      onChange={onChange}
      options={[
        { value: PaymentMethod.CARD, label: t("appointment.payment.card") },
        { value: PaymentMethod.PIX, label: t("appointment.payment.pix") },
      ]}
    />
  );
};
