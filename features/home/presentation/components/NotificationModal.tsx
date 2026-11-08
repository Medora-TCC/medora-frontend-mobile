import { useTheme } from "@/providers/ThemeProvider";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CreditCard from "lucide-react-native/icons/credit-card";
import { useTranslation } from "react-i18next";
import { Pressable, SectionList, Text, View } from "react-native";
import { NotificationItem, NotificationTone } from "../../types/notification";

type NotificationModalProps = {
    visible: boolean;
    notifications: NotificationItem[];
    onClose: () => void;
};

const iconMap = {
    calendar: CalendarDays,
    alert: CircleAlert,
    check: CircleCheck,
    card: CreditCard,
} as const;

export const NotificationModal = ({ visible, notifications, onClose }: NotificationModalProps) => {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation("common");

    const toneColors: Record<NotificationTone, { accent: string; background: string }> = {
        primary: { accent: theme.primary, background: theme.primarySubtle },
        success: { accent: theme.success, background: theme.successSubtle },
        warning: { accent: theme.warning, background: theme.warningSubtle },
        danger: { accent: theme.danger, background: theme.dangerSubtle },
    };

    // o que pede ação fica em cima; o resto vem do mais recente para o mais antigo
    const sections = [
        { title: t("notifications.urgent"), data: notifications.filter((item) => item.urgent) },
        { title: t("notifications.updates"), data: notifications.filter((item) => !item.urgent) },
    ].filter((section) => section.data.length > 0);

    const handleOpen = (item: NotificationItem) => {
        onClose();
        router.push(item.href);
    };

    return (
        <Dialog visible={visible} onClose={onClose} title={t("notifications.title")}>
            <SectionList
                sections={sections}
                keyExtractor={(item) => item.id}
                stickySectionHeadersEnabled={false}
                renderSectionHeader={({ section }) => (
                    <Text
                        className="mb-2 mt-1 text-xs uppercase tracking-wider"
                        style={{ color: theme.textMuted, fontFamily: fonts.bodySemiBold }}
                    >
                        {section.title}
                    </Text>
                )}
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 420 }}
                contentContainerStyle={{ paddingBottom: 8 }}
                ListEmptyComponent={
                    <View
                        className="items-center justify-center rounded-2xl border p-6"
                        style={{ borderColor: theme.border }}
                    >
                        <Text style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}>
                            {t("notifications.empty")}
                        </Text>
                        <Text className="mt-1 text-sm" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                            Quando algo novo chegar, vai aparecer aqui.
                        </Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const Icon = iconMap[item.icon];
                    const colors = toneColors[item.tone];

                    return (
                        <Pressable
                            onPress={() => handleOpen(item)}
                            accessibilityRole="button"
                            accessibilityLabel={item.title}
                            className="mb-3 flex-row items-start rounded-2xl p-4"
                            style={{
                                backgroundColor: theme.surfaceAlt,
                                borderWidth: 1,
                                borderColor: item.unread ? theme.primary : theme.border,
                            }}
                        >
                            <View
                                className="mr-3 h-11 w-11 items-center justify-center rounded-full"
                                style={{ backgroundColor: colors.background }}
                            >
                                <Icon size={18} color={colors.accent} />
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
                                            {t("notifications.new")}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </Pressable>
                    );
                }}
            />
        </Dialog>
    );
};