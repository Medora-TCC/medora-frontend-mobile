import { ConsultationType } from "@/features/appointment/types/appointment";
import { MyAppointment } from "@/features/appointment/types/myAppointment";
import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Clock from "lucide-react-native/icons/clock";
import MapPin from "lucide-react-native/icons/map-pin";
import Video from "lucide-react-native/icons/video";
import { Text, View } from "react-native";

type HomeUpcomingAppointmentCardProps = {
    appointment: MyAppointment;
};

export const HomeUpcomingAppointmentCard = ({ appointment }: HomeUpcomingAppointmentCardProps) => {
    const theme = useTheme();
    const router = useRouter();
    // compact layout; colors remain default
    const isOnline = appointment.consultationType === ConsultationType.TELEMEDICINE;

    return (
        <View
            className="mt-6 overflow-hidden rounded-2xl border"
            style={{
                backgroundColor: theme.surface,
                borderColor: theme.primarySubtle,
                borderWidth: 1.5,
                shadowColor: theme.primary,
                shadowOpacity: 0.1,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
                elevation: 4,
            }}
        >
            <View className="flex-row">
                <View
                    className="w-1"
                    style={{ backgroundColor: theme.primary }}
                />

                <View className="flex-1 p-4">
                    <View className="flex-row items-start justify-between gap-3 mb-3">
                        <View className="flex-1">
                            <View className="flex-row items-center gap-2 mb-1">
                                <View
                                    className="h-6 w-6 items-center justify-center rounded-full"
                                    style={{ backgroundColor: theme.primarySubtle }}
                                >
                                    <Text style={{ fontSize: 10, color: theme.primaryText, fontFamily: fonts.bodySemiBold }}>✓</Text>
                                </View>
                                <Text
                                    className="text-xs uppercase tracking-wider"
                                    style={{ color: theme.primaryText, fontFamily: fonts.bodySemiBold }}
                                >
                                    Próxima
                                </Text>
                            </View>

                            <Text
                                className="text-lg"
                                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                            >
                                Sua consulta está próxima
                            </Text>
                        </View>

                        <View
                            className="flex-row items-center gap-1 rounded-lg px-2.5 py-1.5"
                            style={{ backgroundColor: isOnline ? theme.accentSubtle : theme.primarySubtle }}
                        >
                            {isOnline ? <Video size={12} color={theme.accentText} /> : <MapPin size={12} color={theme.primaryText} />}
                            <Text
                                className="text-xs"
                                style={{
                                    color: isOnline ? theme.accentText : theme.primaryText,
                                    fontFamily: fonts.bodySemiBold,
                                }}
                            >
                                {isOnline ? "Online" : "Presencial"}
                            </Text>
                        </View>
                    </View>

                    <View className="mb-3 flex-row items-center gap-3">
                        <Avatar name={appointment.doctorName} uri={appointment.doctorImage} size="sm" />

                        <View className="flex-1">
                            <View className="flex-row items-start justify-between">
                                <View style={{ flex: 1, paddingRight: 8 }}>
                                    <Text
                                        className="text-base"
                                        style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
                                        numberOfLines={1}
                                    >
                                        {appointment.doctorName}
                                    </Text>
                                    <Text
                                        className="mt-0.5 text-xs"
                                        style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                                    >
                                        {appointment.doctorSpecialty}
                                    </Text>
                                </View>

                                <View style={{ alignItems: "flex-end" }}>
                                    <View className="flex-row items-center gap-1">
                                        <CalendarDays size={14} color={theme.primaryText} />
                                        <Text className="text-sm" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
                                            {appointment.date}
                                        </Text>
                                    </View>

                                    <View className="flex-row items-center gap-1 mt-1">
                                        <Clock size={14} color={theme.primaryText} />
                                        <Text className="text-sm" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
                                            {appointment.time}
                                        </Text>
                                    </View>

                                    {!isOnline && appointment.location && (
                                        <Text className="mt-1 text-xs" style={{ color: theme.textSecondary, fontFamily: fonts.body }} numberOfLines={1}>
                                            {appointment.location}
                                        </Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    </View>

                    {isOnline ? (
                        <Button
                            title="Entrar na teleconsulta"
                            onPress={() => router.push("/(appointment)/teleconsultation")}
                            variant="primary"
                        />
                    ) : (
                        <Button
                            title="Ver detalhes"
                            onPress={() =>
                                router.push({
                                    pathname: "/(appointment)/[id]",
                                    params: { id: appointment.id },
                                } as never)
                            }
                            variant="primary"
                        />
                    )}
                </View>
            </View>
        </View>
    );
};