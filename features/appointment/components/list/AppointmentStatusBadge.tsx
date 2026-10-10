import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import {
  LucideIcon,
} from "lucide-react-native";

import CalendarCheck from "lucide-react-native/icons/calendar-check";
import CalendarClock from "lucide-react-native/icons/calendar-clock";
import CheckCircle2 from "lucide-react-native/icons/circle-check";
import CheckCircle from "lucide-react-native/icons/circle-check-big";
import XCircle from "lucide-react-native/icons/circle-x";
import CreditCard from "lucide-react-native/icons/credit-card";
import Hourglass from "lucide-react-native/icons/hourglass";
import Play from "lucide-react-native/icons/play";
import UserX from "lucide-react-native/icons/user-x";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AppointmentStatus } from "../../types/myAppointment";

type Tone = "primary" | "success" | "accent" | "muted" | "danger" | "warning";

type StatusVisual = {
  i18nKey: string;
  Icon: LucideIcon;
  tone: Tone;
};

const VISUALS: Record<AppointmentStatus, StatusVisual> = {
  [AppointmentStatus.Available]: {
    i18nKey: "myAppointments.status.available",
    Icon: CalendarCheck,
    tone: "muted",
  },
  [AppointmentStatus.Scheduled]: {
    i18nKey: "myAppointments.status.scheduled",
    Icon: CalendarCheck,
    tone: "primary",
  },
  [AppointmentStatus.AwaitingPayment]: {
    i18nKey: "myAppointments.status.awaitingPayment",
    Icon: CreditCard,
    tone: "warning",
  },
  [AppointmentStatus.AwaitingConfirmation]: {
    i18nKey: "myAppointments.status.awaitingConfirmation",
    Icon: Hourglass,
    tone: "warning",
  },
  [AppointmentStatus.Confirmed]: {
    i18nKey: "myAppointments.status.confirmed",
    Icon: CheckCircle,
    tone: "success",
  },
  [AppointmentStatus.InProgress]: {
    i18nKey: "myAppointments.status.inProgress",
    Icon: Play,
    tone: "accent",
  },
  [AppointmentStatus.Completed]: {
    i18nKey: "myAppointments.status.completed",
    Icon: CheckCircle2,
    tone: "muted",
  },
  [AppointmentStatus.RescheduleNeeded]: {
    i18nKey: "myAppointments.status.rescheduleNeeded",
    Icon: CalendarClock,
    tone: "warning",
  },
  [AppointmentStatus.Canceled]: {
    i18nKey: "myAppointments.status.cancelled",
    Icon: XCircle,
    tone: "danger",
  },
  [AppointmentStatus.Absent]: {
    i18nKey: "myAppointments.status.noShow",
    Icon: UserX,
    tone: "warning",
  },
};

type Props = {
  status: AppointmentStatus;
};

export const AppointmentStatusBadge = ({ status }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const { i18nKey, Icon, tone } = VISUALS[status];

  const toneStyles = {
    primary: { bg: theme.primarySubtle, fg: theme.primaryText },
    success: { bg: theme.successSubtle, fg: theme.successText },
    accent: { bg: theme.accentSubtle, fg: theme.accentText },
    muted: { bg: theme.surfaceRaised, fg: theme.textMuted },
    danger: { bg: theme.dangerSubtle, fg: theme.dangerText },
    warning: { bg: theme.warningSubtle, fg: theme.warningText },
  }[tone];

  return (
    <View
      className="flex-row items-center gap-1.5 px-2 rounded-sm self-start"
      style={{ backgroundColor: toneStyles.bg, height: 28 }}
    >
      <Icon size={14} color={toneStyles.fg} />
      <Text
        className="text-xs"
        style={{ color: toneStyles.fg, fontFamily: fonts.bodySemiBold }}
      >
        {t(i18nKey)}
      </Text>
    </View>
  );
};
