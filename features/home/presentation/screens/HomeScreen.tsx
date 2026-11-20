import { splitAppointments, useMyAppointments } from "@/features/appointment/hooks/useMyAppointments";
import { useNow } from "@/features/appointment/hooks/useNow";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { HomeUpcomingAppointmentCard } from "@/features/home/presentation/components/HomeUpcomingAppointmentCard";
import { NotificationModal } from "@/features/home/presentation/components/NotificationModal";
import { usePatient } from "@/features/profile/state/PatientProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Bell from "lucide-react-native/icons/bell";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { HomeDoctorsRow } from "../components/HomeDoctorsRow";
import { HomeSpecialtiesSection } from "../components/HomeSpecialtiesSection";
import { useHomeDoctors } from "../../hooks/useHomeDoctors";
import { useNotifications } from "../../hooks/useNotifications";

export default function HomeScreen() {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation("common");
    const [showNotifications, setShowNotifications] = useState(false);
    const { patient } = usePatient();
    const { isAuthenticated } = useAuth();
    const { appointments, refresh: refreshAppointments } = useMyAppointments({ enabled: isAuthenticated });
    const { notifications, hasUnread, markAllSeen } = useNotifications(appointments, isAuthenticated);
    const { nearby, recent, refresh: refreshDoctors } = useHomeDoctors(appointments);
    // o card sai sozinho 5 minutos depois do fim, sem precisar reabrir a tela
    const now = useNow();
    const upcomingAppointment = useMemo(
        () => (isAuthenticated ? splitAppointments(appointments, now).upcoming[0] : undefined),
        [appointments, isAuthenticated, now]
    );

    // puxar para atualizar: consultas (card e notificações), médicos e a grade de especialidades
    const [refreshing, setRefreshing] = useState(false);
    const [refreshCount, setRefreshCount] = useState(0);
    const refresh = async () => {
        setRefreshing(true);
        setRefreshCount((n) => n + 1);
        try {
            await Promise.all([isAuthenticated ? refreshAppointments() : null, refreshDoctors()]);
        } finally {
            setRefreshing(false);
        }
    };

    return (
        <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
            <View
                className="relative px-4 pb-6"
                // um pouco mais de espaço que o cabeçalho das outras telas, por causa da linha azul no topo
                style={{
                    paddingTop: insets.top + 16,
                    backgroundColor: theme.surface,
                    borderBottomColor: theme.border,
                    borderBottomWidth: 1,
                }}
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
                            {patient ? t("home.greeting", { name: patient.socialName ?? patient.name }) : t("home.greetingGuest")}
                        </Text>

                        <Text
                            className="mt-1 text-sm"
                            style={{ color: theme.textMuted, fontFamily: fonts.body }}
                        >
                            {t("home.subtitle")}
                        </Text>
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t("a11y.notifications")}
                        className="h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: theme.primarySubtle, borderColor: theme.border, borderWidth: 1 }}
                        onPress={() => setShowNotifications(true)}
                    >
                        <Bell size={20} color={theme.primary} />
                        {hasUnread && (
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
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        tintColor={theme.primary}
                        colors={[theme.primary]}
                    />
                }
            >
                <HomeSpecialtiesSection refreshCount={refreshCount} />
                {upcomingAppointment && (
                    <HomeUpcomingAppointmentCard appointment={upcomingAppointment} />
                )}
                <HomeDoctorsRow title={t("home.seeAgain")} doctors={recent} />
                <HomeDoctorsRow
                    title={t("home.nearby")}
                    doctors={nearby}
                    detailOf={(doctor) => `${doctor.distance?.toLocaleString("pt-BR")} km`}
                />
                <View className="h-4" />
            </ScrollView>

            <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="home" />
            </View>

            <NotificationModal
                visible={showNotifications}
                notifications={notifications}
                onClose={() => {
                    setShowNotifications(false);
                    markAllSeen();
                }}
            />
        </View>
    );
}
