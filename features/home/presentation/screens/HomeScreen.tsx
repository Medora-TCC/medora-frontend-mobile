import { APPOINTMENTS_MOCK } from "@/features/appointment/data/appointments.mock";
import { isScheduledStatus, MyAppointment } from "@/features/appointment/types/myAppointment";
import { notificationsMock } from "@/features/home/data/notifications.mock";
import { HomeUpcomingAppointmentCard } from "@/features/home/presentation/components/HomeUpcomingAppointmentCard";
import { NotificationModal } from "@/features/home/presentation/components/NotificationModal";
import { usePatient } from "@/features/profile/state/PatientProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { ensureHitSlop } from "@/shared/a11y/touchTarget";
import { fonts } from "@/shared/theme/constants/fonts";
import { Bell } from "lucide-react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { HomeSpecialtiesSection } from "../components/HomeSpecialtiesSection";

export default function HomeScreen() {
    const theme = useTheme();
    const { t } = useTranslation("common");
    const [showNotifications, setShowNotifications] = useState(false);
    const { patient } = usePatient();
    const hasNewNotifications = notificationsMock.some((notification) => notification.unread);
    const upcomingAppointment = useMemo<MyAppointment | undefined>(
        () => APPOINTMENTS_MOCK.find((appointment) => isScheduledStatus(appointment.status)),
        []
    );

    return (
        <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
            <View
                className="relative px-4 pb-6 pt-16"
                style={{ backgroundColor: theme.surface, borderBottomColor: theme.border, borderBottomWidth: 1 }}
            >
                <View
                    className="absolute left-0 right-0 top-0 h-1"
                    style={{ backgroundColor: theme.primary }}
                />

                <View className="flex-row items-start justify-between">
                    <View className="flex-1 pr-3">
                        <Text
                            className="text-2xl"
                            style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                        >
                            Olá, {patient.name}
                        </Text>

                        <Text
                            className="mt-1 text-sm"
                            style={{ color: theme.textMuted, fontFamily: fonts.body }}
                        >
                            Encontre seu especialista com rapidez
                        </Text>
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t("a11y.notifications")}
                        className="h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: theme.primarySubtle, borderColor: theme.border, borderWidth: 1 }}
                        hitSlop={ensureHitSlop(40, 40)}
                        onPress={() => setShowNotifications(true)}
                    >
                        <Bell size={20} color={theme.primary} />
                        {hasNewNotifications && (
                            <View
                                className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: theme.error }}
                            />
                        )}
                    </Pressable>
                </View>

            </View>

            <ScrollView
                className="flex-1 px-4 pt-4"
                style={{ backgroundColor: theme.surfaceAlt }}
                contentContainerStyle={{ paddingBottom: 24 }}
            >
                <HomeSpecialtiesSection />
                {upcomingAppointment && (
                    <HomeUpcomingAppointmentCard appointment={upcomingAppointment} />
                )}
                <View className="h-4" />
            </ScrollView>

            <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="home" />
            </View>

            <NotificationModal
                visible={showNotifications}
                onClose={() => setShowNotifications(false)}
            />
        </View>
    );
}
