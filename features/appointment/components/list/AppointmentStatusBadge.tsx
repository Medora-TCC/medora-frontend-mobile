import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import {
  CalendarCheck,
  CheckCircle,
  CheckCircle2,
  Play,
  UserX,
  XCircle,
  LucideIcon,
} from "lucide-react-native";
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
  [AppointmentStatus.SCHEDULED]: {
    i18nKey: "myAppointments.status.scheduled",
    Icon: CalendarCheck,
    tone: "primary",
  },
  [AppointmentStatus.CONFIRMED]: {
    i18nKey: "myAppointments.status.confirmed",
    Icon: CheckCircle,
    tone: "success",
  },
  [AppointmentStatus.IN_PROGRESS]: {
    i18nKey: "myAppointments.status.inProgress",
    Icon: Play,
    tone: "accent",
  },
  [AppointmentStatus.COMPLETED]: {
    i18nKey: "myAppointments.status.completed",
    Icon: CheckCircle2,
    tone: "muted",
  },
  [AppointmentStatus.CANCELLED_BY_PATIENT]: {
    i18nKey: "myAppointments.status.cancelled",
    Icon: XCircle,
    tone: "danger",
  },
  [AppointmentStatus.CANCELLED_BY_DOCTOR]: {
    i18nKey: "myAppointments.status.cancelledByDoctor",
    Icon: XCircle,
    tone: "danger",
  },
  [AppointmentStatus.NO_SHOW]: {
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
