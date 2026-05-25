import { notificationsMock } from "@/features/home/data/notifications.mock";
import { NotificationModal } from "@/features/home/presentation/components/NotificationModal";
import { usePatient } from "@/features/profile/state/PatientProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { router } from "expo-router";
import { Bell } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { HomeSearchBar } from "../components/HomeSearchBar";
import { HomeSpecialtiesSection } from "../components/HomeSpecialtiesSection";

export default function HomeScreen() {
    const theme = useTheme();
    const [search, setSearch] = useState("");
    const [showNotifications, setShowNotifications] = useState(false);
    const { patient } = usePatient();
    const hasNewNotifications = notificationsMock.some((notification) => notification.unread);

    return (
        <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
            <View
                className="relative px-4 pb-5 pt-12"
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
                        accessibilityLabel="Abrir notificacoes"
                        className="h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: theme.primarySubtle, borderColor: theme.border, borderWidth: 1 }}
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

                <View className="mt-4">
                    <Pressable
                        onPress={() => router.push("/(doctor)/find")}
                    >
                        <HomeSearchBar
                            value={search}
                            onChangeText={setSearch}
                            editable={false}
                        />
                    </Pressable>
                </View>
            </View>

            <ScrollView
                className="flex-1 px-4 pt-4"
                style={{ backgroundColor: theme.surfaceAlt }}
                contentContainerStyle={{ paddingBottom: 24 }}
            >
                <HomeSpecialtiesSection />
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
