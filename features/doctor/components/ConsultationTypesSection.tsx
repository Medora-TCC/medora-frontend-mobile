import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { formatCurrency } from "@/shared/utils/currency";
import MapPin from "lucide-react-native/icons/map-pin";
import Video from "lucide-react-native/icons/video";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";

type ConsultationTypesSectionProps = {
    doctor: Doctor;
};

export const ConsultationTypesSection = ({ doctor }: ConsultationTypesSectionProps) => {
    const theme = useTheme();

    const hasPresential = doctor.presentialConsultation;
    const hasTeleconsultation = doctor.teleconsultation;

    return (
        <View className="px-4 mb-6">
            <Text
                className="text-lg mb-4"
                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
                Tipos de Consulta
            </Text>

            <View className="gap-3">
                {hasPresential && (
                    <View
                        className="flex-row items-center gap-3 p-3 rounded-lg border"
                        style={{
                            backgroundColor: theme.surfaceRaised,
                            borderColor: theme.border,
                        }}
                    >
                        <MapPin size={20} color={theme.primary} />
                        <View className="flex-1">
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.heading,
                                    fontSize: 14,
                                }}
                            >
                                Presencial
                            </Text>
                            <Text
                                style={{
                                    color: theme.textSecondary,
                                    fontFamily: fonts.body,
                                    fontSize: 12,
                                }}
                                className="mt-1"
                            >
                                {doctor.location || "Endereço não informado"}
                            </Text>
                        </View>
                    </View>
                )}

                {hasTeleconsultation && (
                    <View
                        className="flex-row items-center gap-3 p-3 rounded-lg border"
                        style={{
                            backgroundColor: theme.surfaceRaised,
                            borderColor: theme.border,
                        }}
                    >
                        <Video size={20} color={theme.accent} />
                        <View className="flex-1">
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.heading,
                                    fontSize: 14,
                                }}
                            >
                                Teleconsulta
                            </Text>
                            <Text
                                style={{
                                    color: theme.textSecondary,
                                    fontFamily: fonts.body,
                                    fontSize: 12,
                                }}
                                className="mt-1"
                            >
                                Consulta por vídeo chamada
                            </Text>
                        </View>
                        {doctor.teleconsultationPrice != null && (
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.bodySemiBold,
                                    fontSize: 14,
                                }}
                            >
                                {formatCurrency(doctor.teleconsultationPrice)}
                            </Text>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
};
