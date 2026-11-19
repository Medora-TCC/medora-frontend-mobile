import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { LucideIcon } from "lucide-react-native";
import Briefcase from "lucide-react-native/icons/briefcase";
import Heart from "lucide-react-native/icons/heart";
import MapPin from "lucide-react-native/icons/map-pin";
import Star from "lucide-react-native/icons/star";
import Users from "lucide-react-native/icons/users";
import { joinSpecialties, useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Image, Pressable, Text, View } from "react-native";
import { Doctor } from "../types/doctor";
import { yearsSince } from "../utils/careerPeriod";
import { VerificationSeal } from "./VerificationSeal";

type DoctorInfoCardProps = {
    doctor: Doctor;
    onSchedule: () => void;
    onToggleFavorite: (doctorId: string) => void;
};

const PHOTO_SIZE = 96;

// topo da folha do perfil: foto quadrada ao lado do nome, registro, local e os números do médico
export const DoctorInfoCard = ({ doctor, onSchedule, onToggleFavorite }: DoctorInfoCardProps) => {
    const theme = useTheme();
    const { t, i18n } = useTranslation("doctor");
    const specialtyLabel = useSpecialtyLabel();
    const profile = doctor.profile;
    const crm = profile?.crm;
    const mainRqe = profile?.specialties.find((s) => s.rqe)?.rqe;
    const registry = [crm && `${crm.councilType}-${crm.state} ${crm.number}`, mainRqe && t("header.rqe", { number: mainRqe })]
        .filter(Boolean)
        .join(" | ");

    // anos contados da experiência mais antiga
    const firstStart = profile?.experiences.map((e) => e.startDate).sort()[0];
    const years = firstStart ? yearsSince(firstStart) : doctor.yearsOfExperience;
    const rating = profile?.rating;

    return (
        <View className="px-4 pb-4">
            <View className="flex-row gap-4">
                {doctor.image ? (
                    <Image
                        source={{ uri: doctor.image }}
                        className="rounded-xl"
                        style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
                    />
                ) : (
                    <View
                        className="items-center justify-center rounded-xl"
                        style={{ width: PHOTO_SIZE, height: PHOTO_SIZE, backgroundColor: theme.primarySubtle }}
                    >
                        <Avatar name={doctor.name} size="lg" />
                    </View>
                )}

                <View className="flex-1">
                    <View className="flex-row items-start gap-2">
                        <Text className="flex-1 text-xl" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
                            {doctor.name}
                        </Text>
                        <Pressable
                            onPress={() => onToggleFavorite(doctor.id)}
                            accessibilityRole="button"
                            accessibilityLabel={t(doctor.isFavorite ? "common:a11y.unfavorite" : "common:a11y.favorite")}
                            hitSlop={8}
                        >
                            <Heart
                                size={22}
                                color={doctor.isFavorite ? theme.danger : theme.textMuted}
                                fill={doctor.isFavorite ? theme.danger : "none"}
                            />
                        </Pressable>
                    </View>

                    {!!doctor.specialty && (
                        <Text className="mt-0.5" style={{ color: theme.primary, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>
                            {joinSpecialties(doctor.specialties, specialtyLabel)}
                        </Text>
                    )}
                    {!!registry && (
                        <Text className="mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 12 }}>
                            {registry}
                        </Text>
                    )}
                    <View className="mt-1.5">
                        <VerificationSeal badge={doctor.verificationBadge} verificationDate={doctor.verificationDate} />
                    </View>
                    {!!doctor.city && (
                        <View className="mt-1 flex-row items-center gap-1">
                            <MapPin size={14} color={theme.textMuted} />
                            <Text className="flex-1" style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 12 }}>
                                {doctor.city}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            <View className="mt-4 flex-row flex-wrap gap-2">
                {years != null && years > 0 && (
                    <InfoPill Icon={Briefcase} label={t("header.years", { count: years })} />
                )}
                {!!rating && (
                    <InfoPill
                        Icon={Star}
                        filled
                        label={`${rating.average.toLocaleString(i18n.language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} (${rating.total})`}
                    />
                )}
                <InfoPill Icon={Users} label={t("header.consultations", { count: doctor.totalConsultations ?? 0 })} />
            </View>

            <View className="mt-4">
                <Button title={t("schedule")} onPress={onSchedule} />
            </View>
        </View>
    );
};

type InfoPillProps = {
    Icon: LucideIcon;
    label: string;
    filled?: boolean;
};

const InfoPill = ({ Icon, label, filled }: InfoPillProps) => {
    const theme = useTheme();
    const color = filled ? theme.warning : theme.primary;

    return (
        <View className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5" style={{ backgroundColor: theme.surfaceRaised }}>
            <Icon size={14} color={color} fill={filled ? color : "none"} />
            <Text style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 12 }}>{label}</Text>
        </View>
    );
};
