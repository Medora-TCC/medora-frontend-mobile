import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { X } from "lucide-react-native";
import { DoctorCard } from "../components/DoctorCard";
import { DOCTORS_MOCK, SPECIALTIES_MOCK } from "../data/doctors.mock";
import { Doctor } from "../types/doctor";
import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";

export const FindDoctorScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation("appointments");
    const params = useLocalSearchParams<{ specialty?: string }>();

    const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS_MOCK);
    const [searchText, setSearchText] = useState("");
    const [selectedSpecialty, setSelectedSpecialty] = useState<string>(params.specialty || "");

    // Filter doctors based on search and specialty
    const filteredDoctors = useMemo(() => {
        return doctors.filter((doctor) => {
            const matchesSearch =
                doctor.name.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.specialty.toLowerCase().includes(searchText.toLowerCase());

            const matchesSpecialty =
                !selectedSpecialty || doctor.specialty === selectedSpecialty;

            return matchesSearch && matchesSpecialty;
        });
    }, [doctors, searchText, selectedSpecialty]);

    const handleToggleFavorite = (doctorId: string) => {
        setDoctors(
            doctors.map((doc) =>
                doc.id === doctorId ? { ...doc, isFavorite: !doc.isFavorite } : doc
            )
        );
    };

    const handleSelectDoctor = (doctor: Doctor) => {
        // Navigate to doctor detail screen
        router.push({
            pathname: "/(doctor)/[id]",
            params: { id: doctor.id },
        } as any);
    };

    const handleScheduleConsultation = (doctor: Doctor) => {
        // Navigate directly to appointment booking
        router.push({
            pathname: "/(appointment)/book",
            params: { doctorId: doctor.id, doctorName: doctor.name },
        });
    };

    const handleClearSearch = () => {
        setSearchText("");
        setSelectedSpecialty("");
    };

    return (
        <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ backgroundColor: theme.surfaceAlt }}
        >
            <View
                className="px-4 pt-4 pb-4 border-b"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
                <Text
                    className="text-xl text-center mb-4"
                    style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                >
                    Encontre o Doutor
                </Text>
            </View>

            <ScrollView className="flex-1 px-4 pt-4" style={{ backgroundColor: theme.surfaceAlt }}>
                {/* Search Input */}
                <View className="mb-4">
                    <Input
                        placeholder="Buscar especialidade ou doutor"
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                </View>

                {/* Specialty Filter */}
                <View className="mb-6">
                    <Text
                        className="text-sm mb-2"
                        style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                    >
                        Especialidades
                    </Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        className="gap-2"
                        contentContainerStyle={{ gap: 8 }}
                    >
                        {SPECIALTIES_MOCK.map((specialty) => (
                            <Pressable
                                key={specialty}
                                onPress={() =>
                                    setSelectedSpecialty(
                                        selectedSpecialty === specialty ? "" : specialty
                                    )
                                }
                                className="px-4 py-2 rounded-full border"
                                style={{
                                    backgroundColor:
                                        selectedSpecialty === specialty
                                            ? theme.primary
                                            : theme.surfaceRaised,
                                    borderColor:
                                        selectedSpecialty === specialty
                                            ? theme.primary
                                            : theme.border,
                                }}
                            >
                                <Text
                                    style={{
                                        color:
                                            selectedSpecialty === specialty
                                                ? theme.textInverse
                                                : theme.textPrimary,
                                        fontFamily: fonts.body,
                                        fontSize: 12,
                                    }}
                                >
                                    {specialty}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>

                {/* Active Filters */}
                {(searchText || selectedSpecialty) && (
                    <View className="mb-4 flex-row items-center justify-between">
                        <Text
                            style={{
                                color: theme.textSecondary,
                                fontFamily: fonts.body,
                                fontSize: 12,
                            }}
                        >
                            {filteredDoctors.length} doutor(es) encontrado(s)
                        </Text>
                        <Pressable
                            onPress={handleClearSearch}
                            className="flex-row items-center gap-1"
                        >
                            <X size={16} color={theme.primary} />
                            <Text
                                style={{
                                    color: theme.primary,
                                    fontFamily: fonts.body,
                                    fontSize: 12,
                                }}
                            >
                                Limpar filtros
                            </Text>
                        </Pressable>
                    </View>
                )}

                {/* Doctor List */}
                {filteredDoctors.length > 0 ? (
                    <View className="pb-8">
                        {filteredDoctors.map((doctor) => (
                            <DoctorCard
                                key={doctor.id}
                                doctor={doctor}
                                onPress={() => handleSelectDoctor(doctor)}
                                onSchedule={() => handleScheduleConsultation(doctor)}
                                onToggleFavorite={handleToggleFavorite}
                            />
                        ))}
                    </View>
                ) : (
                    <View className="items-center justify-center py-12">
                        <Text
                            style={{
                                color: theme.textSecondary,
                                fontFamily: fonts.body,
                                fontSize: 14,
                            }}
                        >
                            Nenhum doutor encontrado
                        </Text>
                    </View>
                )}
            </ScrollView>

            <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="doctor" />
            </View>
        </KeyboardAvoidingView>
    );
};
