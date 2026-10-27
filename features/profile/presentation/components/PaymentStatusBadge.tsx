import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { PaymentStatus } from "../../types/payment";

type PaymentStatusBadgeProps = {
  status: PaymentStatus;
};

export const PaymentStatusBadge = ({ status }: PaymentStatusBadgeProps) => {
  const theme = useTheme();
  const { t } = useTranslation("profile");

  const palette: Record<PaymentStatus, { bg: string; fg: string; key: string }> = {
    [PaymentStatus.PAID]: {
      bg: theme.successSubtle,
      fg: theme.successText,
      key: "payments.status.paid",
    },
    [PaymentStatus.PENDING]: {
      bg: theme.warningSubtle,
      fg: theme.warningText,
      key: "payments.status.pending",
    },
    [PaymentStatus.REFUNDED]: {
      bg: theme.surfaceRaised,
      fg: theme.textSecondary,
      key: "payments.status.refunded",
    },
    [PaymentStatus.CANCELED]: {
      bg: theme.surfaceRaised,
      fg: theme.textSecondary,
      key: "payments.status.canceled",
    },
    [PaymentStatus.FAILED]: {
      bg: theme.dangerSubtle,
      fg: theme.dangerText,
      key: "payments.status.failed",
    },
  };

  const { bg, fg, key } = palette[status];

  return (
    <View className="rounded-sm px-2 py-1 self-start" style={{ backgroundColor: bg }}>
      <Text
        className="text-xs"
        style={{ color: fg, fontFamily: fonts.bodySemiBold }}
      >
        {t(key)}
      </Text>
    </View>
  );
};
