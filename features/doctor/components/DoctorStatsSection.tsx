import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Briefcase from "lucide-react-native/icons/briefcase";
import Star from "lucide-react-native/icons/star";
import Users from "lucide-react-native/icons/users";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";
import { formatRating } from "../utils/rating";

type DoctorStatsSectionProps = {
    doctor: Doctor;
};

export const DoctorStatsSection = ({ doctor }: DoctorStatsSectionProps) => {
    const theme = useTheme();

    // anos de experiência ainda não existem no backend; o card só aparece quando houver o dado
    const stats = [
        ...(doctor.yearsOfExperience != null
            ? [
                  {
                      label: "Anos de Experiência",
                      value: doctor.yearsOfExperience.toString(),
                      icon: Briefcase,
                  },
              ]
            : []),
        {
            label: "Consultas",
            value: (doctor.totalConsultations || 0).toLocaleString("pt-BR"),
            icon: Users,
        },
        {
            label:
                doctor.ratingCount === 0
                    ? "Sem avaliações"
                    : `${doctor.ratingCount.toLocaleString("pt-BR")} ${doctor.ratingCount === 1 ? "avaliação" : "avaliações"}`,
            value: doctor.ratingAverage == null ? "—" : formatRating(doctor.ratingAverage),
            icon: Star,
        },
    ];

    return (
        <View className="px-4 mb-6">
            <View className="flex-row gap-3">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <View
                            key={index}
                            className="flex-1 rounded-lg border p-4 items-center"
                            style={{
                                backgroundColor: theme.surfaceRaised,
                                borderColor: theme.border,
                            }}
                        >
                            <Icon size={24} color={theme.primary} />

                            <Text
                                className="mt-2 text-lg"
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.heading,
                                }}
                            >
                                {stat.value}
                            </Text>

                            <Text
                                className="mt-1 text-center text-xs"
                                style={{
                                    color: theme.textSecondary,
                                    fontFamily: fonts.body,
                                }}
                            >
                                {stat.label}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
};
