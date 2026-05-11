import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { PillTabs } from "@/shared/components/PillTabs";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { CancelAppointmentDialog } from "../components/CancelAppointmentDialog";
import { RateAppointmentDialog } from "../components/RateAppointmentDialog";
import { AppointmentCard } from "../components/list/AppointmentCard";
import { APPOINTMENTS_MOCK } from "../data/appointments.mock";
import {
  AppointmentStatus,
  MyAppointment,
  isScheduledStatus,
} from "../types/myAppointment";

type TabKey = "upcoming" | "history";

export const AppointmentListScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("appointments");

  const [appointments, setAppointments] = useState<MyAppointment[]>(APPOINTMENTS_MOCK);
  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  const [cancelTarget, setCancelTarget] = useState<MyAppointment | null>(null);
  const [rateTarget, setRateTarget] = useState<MyAppointment | null>(null);

  const { upcoming, history } = useMemo(() => {
    const up: MyAppointment[] = [];
    const hi: MyAppointment[] = [];
    for (const a of appointments) {
      (isScheduledStatus(a.status) ? up : hi).push(a);
    }
    return { upcoming: up, history: hi };
  }, [appointments]);

  const list = activeTab === "upcoming" ? upcoming : history;

  const handleOpenDetails = (id: string) => {
    router.push({ pathname: "/(appointment)/[id]", params: { id } } as never);
  };

  const handleJoinRoom = () => {
    router.push("/(appointment)/teleconsultation" as never);
  };

  const handleConfirmCancel = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: AppointmentStatus.CANCELLED_BY_PATIENT } : a
      )
    );
    setCancelTarget(null);
    setActiveTab("history");
  };

  const handleSubmitRating = (id: string, rating: number) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, userRating: rating } : a))
    );
    setRateTarget(null);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <View
        className="px-4 pb-4 pt-12"
        style={{
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: 1,
        }}
      >
        <Text
          className="text-2xl"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("myAppointments.list.title")}
        </Text>

        <View className="mt-3">
          <PillTabs<TabKey>
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                key: "upcoming",
                label: t("myAppointments.list.tabs.upcoming"),
                count: upcoming.length,
              },
              {
                key: "history",
                label: t("myAppointments.list.tabs.history"),
                count: history.length,
              },
            ]}
          />
        </View>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {list.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Text
              className="text-lg mb-1"
              style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
            >
              {t(
                activeTab === "upcoming"
                  ? "myAppointments.list.empty.upcomingTitle"
                  : "myAppointments.list.empty.historyTitle"
              )}
            </Text>
            <Text
              className="text-sm"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t(
                activeTab === "upcoming"
                  ? "myAppointments.list.empty.upcomingDescription"
                  : "myAppointments.list.empty.historyDescription"
              )}
            </Text>
          </View>
        ) : (
          list.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              onPress={() => handleOpenDetails(a.id)}
              onJoinRoom={handleJoinRoom}
              onRate={
                a.status === AppointmentStatus.COMPLETED ? () => setRateTarget(a) : undefined
              }
            />
          ))
        )}
      </ScrollView>

      <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
        <HomeBottomNav activeKey="appointments" />
      </View>

      <CancelAppointmentDialog
        visible={!!cancelTarget}
        appointment={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />

      <RateAppointmentDialog
        visible={!!rateTarget}
        appointment={rateTarget}
        onClose={() => setRateTarget(null)}
        onSubmit={handleSubmitRating}
      />
    </View>
  );
};
