import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { ConsultationTypesSection } from "../components/ConsultationTypesSection";
import { DoctorHeroSection } from "../components/DoctorHeroSection";
import { DoctorInfoCard } from "../components/DoctorInfoCard";
import { DoctorStatsSection } from "../components/DoctorStatsSection";
import { SuggestedDoctors } from "../components/SuggestedDoctors";
import { useDoctorDetail } from "../hooks/useDoctorDetail";
import { useDoctors } from "../hooks/useDoctors";
import { Doctor } from "../types/doctor";

export const DoctorDetailScreen = () => {
    const theme = useTheme();
    const router = useRouter();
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
                            {status === "notFound"
                                ? "Médico não encontrado."
                                : "Não foi possível carregar o médico."}
                        </Text>
                        <Pressable
                            onPress={status === "notFound" ? () => router.back() : reload}
                            className="mt-2 py-2"
                        >
                            <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                {status === "notFound" ? "Voltar" : "Tentar novamente"}
                            </Text>
                        </Pressable>
                    </>
                )}
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ backgroundColor: theme.surfaceAlt }}
        >
            <ScrollView
                className="flex-1"
                style={{ backgroundColor: theme.surfaceAlt }}
                contentContainerStyle={{ paddingBottom: 32 }}
            >
                {/* Hero Section */}
                <DoctorHeroSection
                    doctor={doctor}
                    onBack={() => router.back()}
                    onToggleFavorite={toggleFavorite}
                />

                {/* Info Card */}
                <DoctorInfoCard doctor={doctor} />

                {/* Stats */}
                <DoctorStatsSection doctor={doctor} />

                {/* Consultation Types */}
                <ConsultationTypesSection doctor={doctor} />

                {/* Schedule Button */}
                <View className="px-4 mb-6">
                    <Button
                        title="Agendar Consulta"
                        onPress={handleScheduleConsultation}
                    />
                </View>

                {/* Suggested Doctors */}
                <SuggestedDoctors
                    currentDoctor={doctor}
                    allDoctors={doctors}
                    onSelectDoctor={handleSelectDoctor}
                />
            </ScrollView>

            {/* Navbar (hidden on detail screen, optional) */}
            <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="doctor" />
            </View>
        </KeyboardAvoidingView>
    );
};
