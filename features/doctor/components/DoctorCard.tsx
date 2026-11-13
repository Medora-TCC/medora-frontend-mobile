import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { formatCurrency } from "@/shared/utils/currency";
import Heart from "lucide-react-native/icons/heart";
import MapPin from "lucide-react-native/icons/map-pin";
import Star from "lucide-react-native/icons/star";
import Video from "lucide-react-native/icons/video";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Doctor } from "../types/doctor";
import { formatRating } from "../utils/rating";
import { VerificationSeal } from "./VerificationSeal";

type DoctorCardProps = {
    doctor: Doctor;
    onPress: () => void;
    onSchedule: () => void;
    onToggleFavorite: (doctorId: string) => void;
    showDistance?: boolean;
};

export const DoctorCard = ({
    doctor,
    onPress,
    onSchedule,
    onToggleFavorite,
    showDistance = false,
}: DoctorCardProps) => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");
    const place = showDistance && doctor.distance != null ? `${doctor.distance} km` : doctor.location;
    const hasRating = doctor.ratingAverage != null;

    return (
        <Pressable
            onPress={onPress}
            className="rounded-lg overflow-hidden mb-4 border"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
            {/* Header with Doctor Info */}
            <View className="p-4 flex-row items-start gap-4">
                {/* Doctor Image */}
                <Avatar name={doctor.name} uri={doctor.image} size="lg" />

                {/* Doctor Info */}
                <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                        <Text
                            style={{
                                color: theme.textPrimary,
                                fontFamily: fonts.heading,
                                fontSize: 16,
                            }}
                            className="font-semibold flex-1"
                        >
                            {doctor.name}
                        </Text>
                        <Pressable
                            onPress={() => onToggleFavorite(doctor.id)}
                            accessibilityRole="button"
                            accessibilityLabel={t(doctor.isFavorite ? "a11y.unfavorite" : "a11y.favorite")}
                            className="ml-2"
                        >
                            <Heart
                                size={24}
                                color={doctor.isFavorite ? theme.primary : theme.textSecondary}
                                fill={doctor.isFavorite ? theme.primary : "none"}
                            />
                        </Pressable>
                    </View>

                    <Text
                        style={{
                            color: theme.primary,
                            fontFamily: fonts.body,
                            fontSize: 13,
                        }}
                        className="mb-2"
                    >
                        {doctor.specialty}
                    </Text>

                    <View className="mb-2">
                        <VerificationSeal
                            badge={doctor.verificationBadge}
                            verificationDate={doctor.verificationDate}
                            size="sm"
                        />
                    </View>

                    {/* Rating */}
                    {doctor.ratingAverage != null && (
                        <View
                            className="flex-row items-center gap-1 mb-2"
                            accessible
                            accessibilityLabel={`Nota ${formatRating(doctor.ratingAverage)} de 5, ${doctor.ratingCount} ${doctor.ratingCount === 1 ? "avaliação" : "avaliações"}`}
                        >
                            <Star size={12} color={theme.warning} fill={theme.warning} />
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.body,
                                    fontSize: 12,
                                }}
                            >
                                {formatRating(doctor.ratingAverage)}
                            </Text>
                            <Text
                                style={{
                                    color: theme.textSecondary,
                                    fontFamily: fonts.body,
                                    fontSize: 11,
                                }}
                            >
                                ({doctor.ratingCount.toLocaleString("pt-BR")})
                            </Text>
                        </View>
                    )}

                    {/* Experience */}
                    {doctor.yearsOfExperience != null && (
                        <View className="flex-row items-center gap-3 mb-2">
                            <View className="px-2 py-1 rounded" style={{ backgroundColor: theme.successSubtle }}>
                                <Text
                                    style={{
                                        color: theme.success,
                                        fontFamily: fonts.body,
                                        fontSize: 11,
                                    }}
                                >
                                    {t("search.card.years", { count: doctor.yearsOfExperience })}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Localização (ou distância) e nota na mesma linha */}
                    {place || hasRating ? (
                        <View className="flex-row items-center gap-3 mb-3">
                            {!!place && (
                                <View className="flex-row items-center gap-1 flex-shrink">
                                    <MapPin size={12} color={theme.textSecondary} />
                                    <Text
                                        style={{
                                            color: theme.textSecondary,
                                            fontFamily: fonts.body,
                                            fontSize: 11,
                                        }}
                                        numberOfLines={1}
                                    >
                                        {place}
                                    </Text>
                                </View>
                            )}
                            {hasRating && (
                                <View
                                    className="flex-row items-center gap-1"
                                    accessible
                                    accessibilityLabel={`Nota ${formatRating(doctor.ratingAverage!)} de 5, ${doctor.ratingCount} ${doctor.ratingCount === 1 ? "avaliação" : "avaliações"}`}
                                >
                                    <Star size={12} color={theme.warning} fill={theme.warning} />
                                    <Text style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 12 }}>
                                        {formatRating(doctor.ratingAverage!)}
                                    </Text>
                                    <Text style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 11 }}>
                                        ({doctor.ratingCount.toLocaleString("pt-BR")})
                                    </Text>
                                </View>
                            )}
                        </View>
                    ) : null}

                    {/* Consultation Types Icons */}
                    <View className="flex-row items-center gap-2">
                        {doctor.presentialConsultation && (
                            <View className="flex-row items-center gap-1 px-2 py-1 rounded" style={{ backgroundColor: theme.successSubtle }}>
                                <MapPin size={12} color={theme.success} />
                                <Text
                                    style={{
                                        color: theme.success,
                                        fontFamily: fonts.body,
                                        fontSize: 10,
                                    }}
                                >
                                    {t("search.card.inPerson")}
                                </Text>
                            </View>
                        )}
                        {doctor.teleconsultation && (
                            <View className="flex-row items-center gap-1 px-2 py-1 rounded" style={{ backgroundColor: theme.accentSubtle }}>
                                <Video size={12} color={theme.accent} />
                                <Text
                                    style={{
                                        color: theme.accent,
                                        fontFamily: fonts.body,
                                        fontSize: 10,
                                    }}
                                >
                                    {t("search.card.tele")}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Price (só a teleconsulta é paga pelo app) */}
                    {doctor.teleconsultationPrice != null && (
                        <Text
                            className="mt-2"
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
            </View>

            {/* Consultation Button */}
            <View className="px-4 pb-4">
                <Button
                    title={t("schedule")}
                    onPress={onSchedule}
                    variant="primary"
                />
            </View>
        </Pressable>
    );
};
