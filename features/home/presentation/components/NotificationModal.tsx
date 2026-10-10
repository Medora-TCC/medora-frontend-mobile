import { notificationsMock } from "@/features/home/data/notifications.mock";
import { useTheme } from "@/providers/ThemeProvider";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import MessageSquareMore from "lucide-react-native/icons/message-square-more";
import Sparkles from "lucide-react-native/icons/sparkles";
import { FlatList, Text, View } from "react-native";

type NotificationModalProps = {
    visible: boolean;
    onClose: () => void;
};

const iconMap = {
    calendar: CalendarDays,
    alert: CircleAlert,
    message: MessageSquareMore,
    sparkles: Sparkles,
} as const;

export const NotificationModal = ({ visible, onClose }: NotificationModalProps) => {
    const theme = useTheme();

    return (
        <Dialog visible={visible} onClose={onClose} title="Notificações">
            <FlatList
                data={notificationsMock}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 420 }}
                contentContainerStyle={{ paddingBottom: 8 }}
                ListEmptyComponent={
                    <View
                        className="items-center justify-center rounded-2xl border p-6"
                        style={{ borderColor: theme.border }}
                    >
                        <Text style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}>
                            Sem notificações novas
                        </Text>
                        <Text className="mt-1 text-sm" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                            Quando algo novo chegar, vai aparecer aqui.
                        </Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const Icon = iconMap[item.icon];

                    return (
                        <View
                            className="mb-3 flex-row items-start rounded-2xl p-4"
                            style={{
                                backgroundColor: theme.surfaceAlt,
                                borderWidth: 1,
                                borderColor: item.unread ? theme.primary : theme.border,
                            }}
                        >
                            <View
                                className="mr-3 h-11 w-11 items-center justify-center rounded-full"
                                style={{ backgroundColor: item.background }}
                            >
                                <Icon size={18} color={item.accent} />
                            </View>

                            <View className="flex-1">
                                <View className="flex-row items-start justify-between gap-3">
                                    <Text
                                        className="flex-1 text-base"
                                        style={{
                                            color: theme.textPrimary,
                                            fontFamily: item.unread ? fonts.headingSemiBold : fonts.heading,
                                        }}
                                    >
                                        {item.title}
                                    </Text>
                                    <Text className="text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
                                        {item.time}
                                    </Text>
                                </View>

                                <Text
                                    className="mt-1 text-sm leading-5"
                                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                                >
                                    {item.description}
                                </Text>

                                {item.unread && (
                                    <View
                                        className="mt-2 self-start rounded-full px-2 py-1"
                                        style={{ backgroundColor: theme.primarySubtle }}
                                    >
                                        <Text className="text-xs" style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}>
                                            Novo
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    );
                }}
            />
        </Dialog>
    );
};