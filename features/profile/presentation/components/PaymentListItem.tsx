import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import CreditCard from "lucide-react-native/icons/credit-card";
import QrCode from "lucide-react-native/icons/qr-code";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Payment, PaymentMethod } from "../../types/payment";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

type PaymentListItemProps = {
  payment: Payment;
};

const formatAmount = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export const PaymentListItem = ({ payment }: PaymentListItemProps) => {
  const theme = useTheme();
  const { t } = useTranslation("profile");
  const isPix = payment.method === PaymentMethod.PIX;
  const Icon = isPix ? QrCode : CreditCard;

  return (
    <View
      className="flex-row items-center gap-3 rounded-xl border p-4 mb-3"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.primarySubtle }}
      >
        <Icon size={20} color={theme.primary} />
      </View>

      <View className="flex-1">
        <Text
          className="text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
          numberOfLines={1}
        >
          {payment.doctorName}
        </Text>
        <Text
          className="text-xs mt-0.5"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {payment.specialty} • {formatDate(payment.date)}
        </Text>
        <Text
          className="text-xs mt-0.5"
          style={{ color: theme.textMuted, fontFamily: fonts.body }}
        >
          {t(isPix ? "payments.method.pix" : "payments.method.card")}
        </Text>
      </View>

      <View className="items-end gap-1">
        <Text
          className="text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
        >
          {formatAmount(payment.amount, payment.currency)}
        </Text>
        <PaymentStatusBadge status={payment.status} />
      </View>
    </View>
  );
};
