import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { Loading } from "@/shared/components/Loading";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Clock from "lucide-react-native/icons/clock";
import FileText from "lucide-react-native/icons/file-text";
import MapPin from "lucide-react-native/icons/map-pin";
import Video from "lucide-react-native/icons/video";
import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CancelAppointmentDialog } from "../components/CancelAppointmentDialog";
import { RateAppointmentDialog } from "../components/RateAppointmentDialog";
import { ReportIssueDialog } from "../components/ReportIssueDialog";
import { AppointmentStatusNotice } from "../components/AppointmentStatusNotice";
import { AppointmentStatusBadge } from "../components/list/AppointmentStatusBadge";
import { useCancelAppointment } from "../hooks/useCancelAppointment";
import { useMyAppointments } from "../hooks/useMyAppointments";
import { useRateDoctor } from "../hooks/useRateDoctor";
import { useReportIssue } from "../hooks/useReportIssue";
import { ConsultationType } from "../types/appointment";
import { useNow } from "../hooks/useNow";
import {
  AppointmentStatus,
  SUPPORT_EMAIL,
  canReportIssue,
  isPayableStatus,
  isRoomOpen,
  isRoomPending,
  issueBlockReason,
} from "../types/myAppointment";

export const AppointmentDetailScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation("appointments");
  const params = useLocalSearchParams<{ id?: string }>();

  // não existe GET de uma consulta só: busca a lista e procura pelo id
  const { appointments, status, refresh, refreshing, cancel } = useMyAppointments();
  const cancelFlow = useCancelAppointment(cancel, t);
  const rateFlow = useRateDoctor(t);
  const now = useNow();

  const found = appointments.find((a) => a.id === params.id);
  const appointment = found && { ...found, userRating: rateFlow.ratingOf(found) };

  // o relato vem do servidor: depois de reabrir o app, o paciente vê o andamento em vez do botão
  const isTeleconsultation = found?.consultationType === ConsultationType.TELEMEDICINE;
  const issueFlow = useReportIssue(t, found?.id, !!found && isTeleconsultation && canReportIssue(found, Number.POSITIVE_INFINITY));
  // o botão de relatar fica sempre ativo; quando não dá, ao tocar aparece o motivo e o e-mail de suporte
  const [showIssueBlock, setShowIssueBlock] = useState(false);

  if (!appointment && status === "loading") {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: theme.surfaceAlt }}
      >
        <Loading />
      </View>
    );
  }

  if (!appointment) {
    return (
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: theme.surfaceAlt }}
      >
        <Text
          className="text-lg"
          style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
        >
          {t("myAppointments.detail.notFound")}
        </Text>
        <View className="mt-4 w-full max-w-xs">
          <Button
            title={t("myAppointments.detail.back")}
            onPress={() => router.back()}
            variant="secondary"
          />
        </View>
      </View>
    );
  }

  const isOnline = appointment.consultationType === ConsultationType.TELEMEDICINE;
  // a última linha visível do cartão não leva divisória
  const showLocation = !!appointment.location && !isOnline;
  const canCancel = !!appointment.cancellable;
  // só entra na sala quem tem a consulta confirmada (paga e aceita pelo médico), a partir de 5 min antes
  const canJoinRoom = isOnline && isRoomOpen(appointment, now);
  const roomPending = isOnline && isRoomPending(appointment, now);
  const canPay = isOnline && isPayableStatus(appointment.status);
  const canRate = appointment.status === AppointmentStatus.Completed;
  const issue = issueFlow.issue;
  const issueBlock = issue ? "alreadyReported" : issueBlockReason(appointment, isOnline, now);
  const handleReportIssue = () => {
    if (issueBlock) setShowIssueBlock(true);
    else issueFlow.open(appointment);
  };
  const issueStatusKey = !issue
    ? null
    : issue.status === "Open"
      ? "open"
      : issue.resolution === "PatientRefunded"
        ? "refunded"
        : "released";

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("myAppointments.detail.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} colors={[theme.primary]} />
        }
      >
        <View className="mb-4">
          <AppointmentStatusBadge status={appointment.status} />
          <AppointmentStatusNotice
            status={appointment.status}
            cancellationReason={appointment.cancellationReason}
            isOnline={isOnline}
          />
        </View>

        <Pressable
          onPress={() =>
            router.push({
              pathname: "/(doctor)/[id]",
              params: { id: appointment.doctorId },
            } as never)
          }
          className="flex-row items-center gap-3 rounded-xl border p-4 mb-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <Avatar
            name={appointment.doctorName}
            uri={appointment.doctorImage}
            size="lg"
          />
          <View className="flex-1">
            <Text
              style={{
                color: theme.textPrimary,
                fontFamily: fonts.headingSemiBold,
                fontSize: 16,
              }}
              numberOfLines={1}
            >
              {appointment.doctorName}
            </Text>
            {!!appointment.doctorSpecialty && (
              <Text
                className="text-sm mt-0.5"
                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
              >
                {appointment.doctorSpecialty}
              </Text>
            )}
            <Text
              className="text-xs mt-1"
              style={{ color: theme.primaryText, fontFamily: fonts.bodySemiBold }}
            >
              {t("myAppointments.detail.viewProfile")}
            </Text>
          </View>
          <ChevronRight size={20} color={theme.textMuted} />
        </Pressable>

        <View
          className="rounded-xl border p-4 mb-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <DetailRow
            icon={<CalendarDays size={18} color={theme.primary} />}
            label={t("myAppointments.detail.fields.date")}
            value={appointment.date}
          />
          <DetailRow
            icon={<Clock size={18} color={theme.primary} />}
            label={t("myAppointments.detail.fields.time")}
            value={appointment.time}
          />
          <DetailRow
            icon={
              isOnline ? (
                <Video size={18} color={theme.primary} />
              ) : (
                <MapPin size={18} color={theme.primary} />
              )
            }
            label={t("myAppointments.detail.fields.type")}
            last={!showLocation}
            value={t(
              isOnline
                ? "appointment.consultation.telemedicine"
                : "appointment.consultation.inPerson"
            )}
          />
          {showLocation && (
            <DetailRow
              icon={<MapPin size={18} color={theme.primary} />}
              label={t("myAppointments.detail.fields.location")}
              value={appointment.location!}
              last
            />
          )}
        </View>

        {!!(appointment.reason) && (
          <View
            className="rounded-xl border p-4 mb-3"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <View className="flex-row items-center gap-2 mb-2">
              <FileText size={18} color={theme.textSecondary} />
              <Text
                className="text-sm"
                style={{ color: theme.textSecondary, fontFamily: fonts.bodySemiBold }}
              >
                {t("myAppointments.detail.fields.reason")}
              </Text>
            </View>
            <Text
              className="text-base"
              style={{
                color: theme.textPrimary,
                fontFamily: fonts.body,
                lineHeight: 22,
              }}
            >
              {appointment.reason}
            </Text>
          </View>
        )}

        <View className="gap-3 mt-2">
          {canPay && (
            <Button
              title={t("myAppointments.detail.actions.pay")}
              onPress={() =>
                router.push({ pathname: "/(appointment)/pay", params: { id: appointment.id } } as never)
              }
              variant="primary"
            />
          )}
          {canJoinRoom && (
            <Button
              title={t("myAppointments.detail.actions.joinRoom")}
              onPress={() =>
                router.push({ pathname: "/(appointment)/teleconsultation", params: { id: appointment.id } } as never)
              }
              variant="primary"
            />
          )}
          {roomPending && (
            <Text className="text-sm text-center" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
              {t("myAppointments.detail.roomOpensSoon")}
            </Text>
          )}
          {canRate && (
            <Button
              title={t(
                appointment.userRating
                  ? "myAppointments.detail.actions.editRating"
                  : "myAppointments.detail.actions.rate"
              )}
              onPress={() => rateFlow.open(appointment)}
              variant="primary"
            />
          )}
          {isOnline && (
            <Button
              title={t("myAppointments.detail.actions.reportIssue")}
              onPress={handleReportIssue}
              variant="outline"
            />
          )}
          {showIssueBlock && !!issueBlock && (
            <Text
              accessibilityRole="alert"
              className="text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {`${t(`myAppointments.detail.issueBlocked.${issueBlock}`)} ${t("myAppointments.detail.issueBlocked.email", { email: SUPPORT_EMAIL })}`}
            </Text>
          )}
          {!!issueStatusKey && (
            <Text
              className="text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t(`myAppointments.detail.issueStatus.${issueStatusKey}`)}
            </Text>
          )}
          {canCancel && (
            <Button
              title={t("myAppointments.detail.actions.cancel")}
              onPress={() => cancelFlow.open(appointment)}
              variant="outline"
            />
          )}
        </View>
      </ScrollView>

      <CancelAppointmentDialog
        visible={!!cancelFlow.target}
        appointment={cancelFlow.target}
        onClose={cancelFlow.close}
        onConfirm={cancelFlow.confirm}
        submitting={cancelFlow.submitting}
        error={cancelFlow.error}
      />

      <RateAppointmentDialog
        visible={!!rateFlow.target}
        appointment={rateFlow.target}
        onClose={rateFlow.close}
        onSubmit={rateFlow.confirm}
        submitting={rateFlow.submitting}
        error={rateFlow.error}
      />

      <ReportIssueDialog
        visible={!!issueFlow.target}
        appointment={issueFlow.target}
        onClose={issueFlow.close}
        onSubmit={issueFlow.confirm}
        submitting={issueFlow.submitting}
        error={issueFlow.error}
      />
    </View>
  );
};

type DetailRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
  last?: boolean;
};

const DetailRow = ({ icon, label, value, last }: DetailRowProps) => {
  const theme = useTheme();
  return (
    <View
      className="flex-row items-center gap-3 py-2"
      style={
        last
          ? undefined
          : { borderBottomWidth: 1, borderBottomColor: theme.border }
      }
    >
      <View className="w-6 items-center">{icon}</View>
      <Text
        className="text-sm w-20"
        style={{ color: theme.textSecondary, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      <Text
        className="flex-1 text-base"
        style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
      >
        {value}
      </Text>
    </View>
  );
};
