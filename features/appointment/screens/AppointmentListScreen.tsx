import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { PillTabs } from "@/shared/components/PillTabs";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { CancelAppointmentDialog } from "../components/CancelAppointmentDialog";
import { RateAppointmentDialog } from "../components/RateAppointmentDialog";
import { AppointmentCard } from "../components/list/AppointmentCard";
import { AppointmentSortKey, AppointmentSortOptions } from "../components/list/AppointmentSortOptions";
import { useCancelAppointment } from "../hooks/useCancelAppointment";
import { useRateDoctor } from "../hooks/useRateDoctor";
import { splitAppointments, useMyAppointments } from "../hooks/useMyAppointments";
import { useNow } from "../hooks/useNow";
import { AppointmentStatus, MyAppointment } from "../types/myAppointment";

type TabKey = "upcoming" | "history";

export const AppointmentListScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("appointments");

  const { appointments, status, reload, refresh, refreshing, cancel } = useMyAppointments();
  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  const [sortKey, setSortKey] = useState<AppointmentSortKey>("date");

  const cancelFlow = useCancelAppointment(cancel, t, () => setActiveTab("history"));
  const rateFlow = useRateDoctor(t);
  const { ratingOf } = rateFlow;

  // a consulta passa para o histórico sozinha 5 minutos depois do fim, sem reabrir a tela
  const now = useNow();
  const { upcoming, history } = useMemo(
    () => splitAppointments(appointments.map((a) => ({ ...a, userRating: ratingOf(a) })), now),
    [appointments, ratingOf, now],
  );

  const list = useMemo(() => {
    const source = activeTab === "upcoming" ? upcoming : history;

    if (sortKey === "name") {
      return [...source].sort((a, b) => a.doctorName.localeCompare(b.doctorName, undefined, { sensitivity: "base" }));
    }

    // pela data: nas agendadas a mais próxima primeiro, no histórico a mais recente
    const direction = activeTab === "upcoming" ? 1 : -1;
    const startOf = (a: MyAppointment) => (a.startDateTime ? Date.parse(a.startDateTime) : 0);

    return [...source].sort((a, b) => direction * (startOf(a) - startOf(b)));
  }, [activeTab, sortKey, upcoming, history]);

  const handleOpenDetails = (id: string) => {
    router.push({ pathname: "/(appointment)/[id]", params: { id } } as never);
  };

  const handlePay = (id: string) => {
    router.push({ pathname: "/(appointment)/pay", params: { id } } as never);
  };

  const handleJoinRoom = (id: string) => {
    router.push({ pathname: "/(appointment)/teleconsultation", params: { id } } as never);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("myAppointments.list.title")} showBack={false} />

      <View className="px-4 pb-4 pt-4" style={{ backgroundColor: theme.surface }}>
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

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} colors={[theme.primary]} />
        }
      >
        {status === "loading" && appointments.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Loading />
          </View>
        ) : status === "error" ? (
          <View className="items-center justify-center py-16">
            <Text
              className="text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t("myAppointments.list.loadError")}
            </Text>
            <Pressable onPress={reload} className="mt-2 py-2">
              <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                {t("myAppointments.list.retry")}
              </Text>
            </Pressable>
          </View>
        ) : list.length === 0 ? (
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
          <>
            <AppointmentSortOptions
              label={t("myAppointments.list.sort.label")}
              options={[
                {
                  key: "date",
                  label: t(activeTab === "upcoming" ? "myAppointments.list.sort.soonest" : "myAppointments.list.sort.date"),
                },
                { key: "name", label: t("myAppointments.list.sort.name") },
              ]}
              selected={sortKey}
              onSelect={setSortKey}
            />
            {list.map((a) => (
              <AppointmentCard
                key={a.id}
                appointment={a}
                onPress={() => handleOpenDetails(a.id)}
                onJoinRoom={() => handleJoinRoom(a.id)}
                onPay={() => handlePay(a.id)}
                onRate={
                  a.status === AppointmentStatus.Completed ? () => rateFlow.open(a) : undefined
                }
              />
            ))}
          </>
        )}
      </ScrollView>

      <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
        <HomeBottomNav activeKey="appointments" />
      </View>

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
    </View>
  );
};
