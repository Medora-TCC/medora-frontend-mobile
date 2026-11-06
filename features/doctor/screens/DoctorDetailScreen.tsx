import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConsultationTypesSection } from "../components/ConsultationTypesSection";
import { DoctorAboutSection } from "../components/DoctorAboutSection";
import { DoctorDocumentsSection } from "../components/DoctorDocumentsSection";
import { DoctorEducationSection } from "../components/DoctorEducationSection";
import { DoctorExperienceSection } from "../components/DoctorExperienceSection";
import { DoctorInfoCard } from "../components/DoctorInfoCard";
import { DoctorLanguagesSection } from "../components/DoctorLanguagesSection";
import { DoctorSpecialtiesSection } from "../components/DoctorSpecialtiesSection";
import { SuggestedDoctors } from "../components/SuggestedDoctors";
import { useDoctorDetail } from "../hooks/useDoctorDetail";
import { useDoctors } from "../hooks/useDoctors";
import { Doctor } from "../types/doctor";

// espaço da tela anterior que continua aparecendo acima da folha
const SHEET_TOP_GAP = 40;

// o perfil sobe como uma folha que cobre quase toda a tela; tocar fora ou na alça fecha
export const DoctorDetailScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation("doctor");
    const params = useLocalSearchParams<{ id?: string }>();

    const { doctor, status, reload, toggleFavorite } = useDoctorDetail(params.id);
    // lista usada só para as sugestões; se falhar, a seção simplesmente não aparece
    const { doctors } = useDoctors();

    const close = () => router.back();

    const handleSelectDoctor = (selectedDoctor: Doctor) => {
        router.push({ pathname: "/(doctor)/[id]", params: { id: selectedDoctor.id } } as never);
    };

    const handleScheduleConsultation = () => {
        if (!doctor) return;
        router.push({
            pathname: "/(appointment)/book",
            params: {
                doctorId: doctor.id,
                doctorName: doctor.name,
                doctorSpecialty: doctor.specialty,
                price: doctor.teleconsultationPrice,
            },
        });
    };

    const profile = doctor?.profile;

    return (
        <View className="flex-1" style={{ backgroundColor: theme.overlayBackdrop }}>
            <Pressable
                className="absolute inset-0"
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel={t("common:a11y.close")}
            />

            <View
                className="flex-1 rounded-t-3xl overflow-hidden"
                style={{ marginTop: insets.top + SHEET_TOP_GAP, backgroundColor: theme.surface }}
            >
                <Pressable
                    onPress={close}
                    accessibilityRole="button"
                    accessibilityLabel={t("common:a11y.close")}
                    className="items-center pt-3 pb-4"
                >
                    <View className="h-1.5 w-12 rounded-full" style={{ backgroundColor: theme.borderHover }} />
                </Pressable>

                {status !== "ready" || !doctor ? (
                    <View className="flex-1 items-center justify-center px-6">
                        {status === "loading" ? (
                            <Loading />
                        ) : (
                            <>
                                <Text className="text-sm text-center" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                                    {t(status === "notFound" ? "notFound" : "loadError")}
                                </Text>
                                <Pressable onPress={status === "notFound" ? close : reload} className="mt-2 py-2">
                                    <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                        {t(status === "notFound" ? "back" : "retry")}
                                    </Text>
                                </Pressable>
                            </>
                        )}
                    </View>
                ) : (
                    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
                        <DoctorInfoCard doctor={doctor} onSchedule={handleScheduleConsultation} onToggleFavorite={toggleFavorite} />

                        <DoctorSpecialtiesSection specialties={profile?.specialties ?? []} />
                        <DoctorAboutSection bio={profile?.bio} />
                        <DoctorEducationSection educations={profile?.educations ?? []} />
                        <DoctorExperienceSection experiences={profile?.experiences ?? []} />
                        <DoctorLanguagesSection languages={profile?.languages ?? []} />
                        <ConsultationTypesSection doctor={doctor} />
                        <DoctorDocumentsSection profile={profile} />

                        <SuggestedDoctors currentDoctor={doctor} allDoctors={doctors} onSelectDoctor={handleSelectDoctor} />
                    </ScrollView>
                )}
            </View>
        </View>
    );
};
