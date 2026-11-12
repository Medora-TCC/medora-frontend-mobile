import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Clock from "lucide-react-native/icons/clock";
import MapPin from "lucide-react-native/icons/map-pin";
import Video from "lucide-react-native/icons/video";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ConsultationType } from "../../types/appointment";
import {
  AppointmentStatus,
  MyAppointment,
  isRoomOpen,
  isPayableStatus,
} from "../../types/myAppointment";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { useNow } from "../../hooks/useNow";

type Props = {
  appointment: MyAppointment;
  onPress: () => void;
  onJoinRoom?: () => void;
  onRate?: () => void;
  onPay?: () => void;
};

export const AppointmentCard = ({ appointment, onPress, onJoinRoom, onRate, onPay }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const isOnline = appointment.consultationType === ConsultationType.TELEMEDICINE;
  const isCompleted = appointment.status === AppointmentStatus.Completed;
  // só entra na sala quem tem a consulta confirmada, ou seja, paga e aceita pelo médico
  const now = useNow();
  const canJoinRoom = isOnline && isRoomOpen(appointment, now) && onJoinRoom;
  const canPay = isOnline && isPayableStatus(appointment.status) && onPay;

  return (
    <Pressable
      onPress={onPress}
      className="rounded-xl border p-4 mb-3"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="flex-row gap-3">
        <Avatar name={appointment.doctorName} uri={appointment.doctorImage} size="md" />

        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <Text
              className="flex-1"
              style={{
                color: theme.textPrimary,
                fontFamily: fonts.headingSemiBold,
                fontSize: 16,
              }}
              numberOfLines={1}
            >
              {appointment.doctorName}
            </Text>
            {/* tipo da consulta sempre à vista, também no histórico */}
            {isOnline ? (
              <View
                className="flex-row items-center gap-1 px-2 rounded-sm"
                style={{ backgroundColor: theme.accentSubtle, height: 24 }}
              >
                <Video size={12} color={theme.accentText} />
                <Text
                  className="text-xs"
                  style={{ color: theme.accentText, fontFamily: fonts.bodySemiBold }}
                >
                  {t("myAppointments.card.online")}
                </Text>
              </View>
            ) : (
              <View
                className="flex-row items-center gap-1 px-2 rounded-sm"
                style={{ backgroundColor: theme.surfaceRaised, height: 24 }}
              >
                <MapPin size={12} color={theme.textSecondary} />
                <Text
                  className="text-xs"
                  style={{ color: theme.textSecondary, fontFamily: fonts.bodySemiBold }}
                >
                  {t("myAppointments.card.inPerson")}
                </Text>
              </View>
            )}
          </View>

          {/* a lista de consultas não traz a especialidade; sem ela, a linha não ocupa espaço */}
          {!!appointment.doctorSpecialty && (
            <Text
              className="text-sm mt-0.5"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {appointment.doctorSpecialty}
            </Text>
          )}

          <View className="flex-row items-center gap-4 mt-2">
            <View className="flex-row items-center gap-1.5">
              <CalendarDays size={14} color={theme.textMuted} />
              <Text
                className="text-xs"
                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
              >
                {appointment.date}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Clock size={14} color={theme.textMuted} />
              <Text
                className="text-xs"
                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
              >
                {appointment.time}
              </Text>
            </View>
          </View>

          {appointment.status !== AppointmentStatus.Scheduled && (
            <View className="mt-2">
              <AppointmentStatusBadge status={appointment.status} />
            </View>
          )}
        </View>
      </View>

      <View className="mt-4">
        {canJoinRoom ? (
          <Button
            title={t("myAppointments.card.joinRoom")}
            onPress={onJoinRoom}
            variant="primary"
          />
        ) : canPay ? (
          <Button title={t("myAppointments.card.pay")} onPress={onPay} variant="primary" />
        ) : isCompleted && onRate ? (
          <Button
            title={t(
              appointment.userRating
                ? "myAppointments.card.editRating"
                : "myAppointments.card.rate"
            )}
            onPress={onRate}
            variant="outline"
          />
        ) : (
          <Button
            title={t("myAppointments.card.details")}
            onPress={onPress}
            variant="secondary"
          />
        )}
      </View>
    </Pressable>
  );
};
