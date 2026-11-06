import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import MapPin from "lucide-react-native/icons/map-pin";
import Star from "lucide-react-native/icons/star";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";

type DoctorInfoCardProps = {
    doctor: Doctor;
    onSchedule: () => void;
};

// cabeçalho do perfil: nome, especialidades, registro, cidade, avaliação e o botão principal
export const DoctorInfoCard = ({ doctor, onSchedule }: DoctorInfoCardProps) => {
    const theme = useTheme();
    const { t, i18n } = useTranslation("doctor");
    const profile = doctor.profile;
    const crm = profile?.crm;
    const rating = profile?.rating;
    const headline = profile?.specialties.length ? profile.specialties.map((s) => s.name).join(" · ") : doctor.specialty;

    return (
        <View className="px-4 pt-3 pb-5">
            <Text className="text-2xl" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
                {doctor.name}
            </Text>

            {!!headline && (
                <Text className="mt-1" style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 15 }}>
                    {headline}
                </Text>
            )}

            {!!crm && (
                <View className="mt-2 flex-row items-center gap-1.5">
                    <BadgeCheck size={16} color={theme.primary} />
                    <Text style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 13 }}>
                        {`${crm.councilType} ${crm.number}/${crm.state}`}
                    </Text>
                </View>
            )}

            {!!doctor.city && (
                <View className="mt-1 flex-row items-center gap-1.5">
                    <MapPin size={16} color={theme.textMuted} />
                    <Text style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 13 }}>{doctor.city}</Text>
                </View>
            )}

            <View className="mt-3 flex-row flex-wrap items-center gap-x-2">
                {!!rating && (
                    <>
                        <Star size={14} color={theme.warning} fill={theme.warning} />
                        <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>
                            {rating.average.toLocaleString(i18n.language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
                            {`(${t("header.reviews", { count: rating.total })})  ·`}
                        </Text>
                    </>
                )}
                <Text style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
                    {t("header.consultations", { count: doctor.totalConsultations ?? 0 })}
                </Text>
            </View>

            <View className="mt-4">
                <Button title={t("schedule")} onPress={onSchedule} />
            </View>
        </View>
    );
};
