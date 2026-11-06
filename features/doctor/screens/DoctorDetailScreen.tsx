import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ConsultationTypesSection } from "../components/ConsultationTypesSection";
import { DoctorAboutSection } from "../components/DoctorAboutSection";
import { DoctorEducationSection } from "../components/DoctorEducationSection";
import { DoctorExperienceSection } from "../components/DoctorExperienceSection";
import { DoctorHeroSection } from "../components/DoctorHeroSection";
import { DoctorInfoCard } from "../components/DoctorInfoCard";
import { DoctorLanguagesSection } from "../components/DoctorLanguagesSection";
import { DoctorSpecialtiesSection } from "../components/DoctorSpecialtiesSection";
import { SuggestedDoctors } from "../components/SuggestedDoctors";
import { useDoctorDetail } from "../hooks/useDoctorDetail";
import { useDoctors } from "../hooks/useDoctors";
import { Doctor } from "../types/doctor";

export const DoctorDetailScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation("doctor");
    const params = useLocalSearchParams<{ id?: string }>();

    const { doctor, status, reload, toggleFavorite } = useDoctorDetail(params.id);
    // lista usada só para as sugestões; se falhar, a seção simplesmente não aparece
    const { doctors } = useDoctors();

    const handleSelectDoctor = (selectedDoctor: Doctor) => {
        // Navigate to the detail screen of the selected doctor
        router.push({
            pathname: "/(doctor)/[id]",
            params: { id: selectedDoctor.id },
        } as any);
    };

    const handleScheduleConsultation = () => {
        if (doctor) {
            router.push({
                pathname: "/(appointment)/book",
                params: {
                    doctorId: doctor.id,
                    doctorName: doctor.name,
                    doctorSpecialty: doctor.specialty,
                    price: doctor.teleconsultationPrice,
                },
            });
        }
    };

    if (status !== "ready" || !doctor) {
        return (
            <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: theme.surfaceAlt }}>
                {status === "loading" ? (
                    <Loading />
                ) : (
                    <>
                        <Text
                            className="text-sm text-center"
                            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                        >
                            {t(status === "notFound" ? "notFound" : "loadError")}
                        </Text>
                        <Pressable
                            onPress={status === "notFound" ? () => router.back() : reload}
                            className="mt-2 py-2"
                        >
                            <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                {t(status === "notFound" ? "back" : "retry")}
                            </Text>
                        </Pressable>
                    </>
                )}
            </View>
        );
    }

    const profile = doctor.profile;

    // perfil no estilo LinkedIn: topo com capa e botão de agendar, depois blocos que só
    // aparecem quando há dado (sobre, especialidades, experiência, formação, idiomas)
    return (
        <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
                <View className="mb-2" style={{ backgroundColor: theme.surface }}>
                    <DoctorHeroSection doctor={doctor} onBack={() => router.back()} onToggleFavorite={toggleFavorite} />
                    <DoctorInfoCard doctor={doctor} onSchedule={handleScheduleConsultation} />
                </View>

                <DoctorAboutSection bio={profile?.bio} />
                <DoctorSpecialtiesSection specialties={profile?.specialties.filter((s) => s.rqe) ?? []} />
                <DoctorExperienceSection experiences={profile?.experiences ?? []} />
                <DoctorEducationSection educations={profile?.educations ?? []} />
                <DoctorLanguagesSection languages={profile?.languages ?? []} />
                <ConsultationTypesSection doctor={doctor} />

                <SuggestedDoctors currentDoctor={doctor} allDoctors={doctors} onSelectDoctor={handleSelectDoctor} />
            </ScrollView>

            <View className="px-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="doctor" />
            </View>
        </View>
    );
};
