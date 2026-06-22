import { useTheme } from "@/providers/ThemeProvider";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useMemo, useEffect } from "react";
import { measure } from "@/shared/perf/measure";
import { View, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { DOCTORS_MOCK } from "../data/doctors.mock";
import { Doctor } from "../types/doctor";
import { DoctorHeroSection } from "../components/DoctorHeroSection";
import { DoctorInfoCard } from "../components/DoctorInfoCard";
import { DoctorStatsSection } from "../components/DoctorStatsSection";
import { ConsultationTypesSection } from "../components/ConsultationTypesSection";
import { SuggestedDoctors } from "../components/SuggestedDoctors";
import { Button } from "@/shared/components/Button";
import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";

export const DoctorDetailScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const params = useLocalSearchParams<{ id?: string }>();

    const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS_MOCK);

    // Find doctor by ID
    const doctor = useMemo(() => {
        return doctors.find((d) => d.id === params.id);
    }, [params.id, doctors]);

    // RNF06: baseline measurement for doctor detail open. Wraps the (currently
    // synchronous) mock lookup so it yields real numbers once a backend fetch
    // replaces the mock.
    useEffect(() => {
        void measure("doctors.detail.open", async () => doctor);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.id]);

    const handleToggleFavorite = (doctorId: string) => {
        setDoctors(
            doctors.map((doc) =>
                doc.id === doctorId ? { ...doc, isFavorite: !doc.isFavorite } : doc
            )
        );
    };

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
                params: { doctorId: doctor.id, doctorName: doctor.name },
            });
        }
    };

    if (!doctor) {
        return (
            <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.surfaceAlt }}>
                {/* Doctor not found */}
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
                    onToggleFavorite={handleToggleFavorite}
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
