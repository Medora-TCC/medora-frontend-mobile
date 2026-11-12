import { Doctor } from "@/features/doctor/types/doctor";
import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { joinSpecialties, useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";

type HomeDoctorsRowProps = {
    title: string;
    doctors: Doctor[];
    // linha de apoio do card, como a distância
    detailOf?: (doctor: Doctor) => string | undefined;
};

export const HomeDoctorsRow = ({ title, doctors, detailOf }: HomeDoctorsRowProps) => {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation("common");
    const specialtyLabel = useSpecialtyLabel();

    if (doctors.length === 0) return null;

    return (
        <View className="mt-4">
            <Text className="mb-3 text-lg" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
                {title}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {doctors.map((doctor) => {
                    const detail = detailOf?.(doctor);

                    return (
                        <Pressable
                            key={doctor.id}
                            onPress={() => router.push({ pathname: "/(doctor)/[id]", params: { id: doctor.id } } as never)}
                            className="items-center rounded-2xl border p-3"
                            style={{ width: 170, backgroundColor: theme.surface, borderColor: theme.border }}
                        >
                            <Avatar name={doctor.name} uri={doctor.image} size="md" />

                            <Text
                                className="mt-2 text-center text-sm"
                                numberOfLines={1}
                                style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
                            >
                                {doctor.name}
                            </Text>

                            <Text
                                className="text-center text-xs"
                                numberOfLines={1}
                                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                            >
                                {joinSpecialties(doctor.specialties, specialtyLabel)}
                            </Text>

                            {!!detail && (
                                <Text className="mt-1 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
                                    {detail}
                                </Text>
                            )}

                            <View className="mt-3 w-full">
                                <Button
                                    title={t("home.book")}
                                    variant="outline"
                                    onPress={() =>
                                        router.push({
                                            pathname: "/(appointment)/book",
                                            params: {
                                                doctorId: doctor.id,
                                                doctorName: doctor.name,
                                                doctorSpecialty: doctor.specialty,
                                                price: doctor.teleconsultationPrice,
                                            },
                                        })
                                    }
                                />
                            </View>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};
