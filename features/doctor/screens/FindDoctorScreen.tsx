import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Input } from "@/shared/components/Input";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { DoctorListSection } from "../components/DoctorListSection";
import { FilterModal } from "../components/FilterModal";
import { FindDoctorHeader } from "../components/FindDoctorHeader";
import { SpecialtyFilterSection } from "../components/SpecialtyFilterSection";
import { useDoctors } from "../hooks/useDoctors";
import { useSpecialties } from "../hooks/useSpecialties";
import { Doctor, DoctorSortBy } from "../types/doctor";

export const FindDoctorScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const params = useLocalSearchParams<{ specialty?: string }>();

    const { doctors, status, hasLocation, reload, toggleFavorite } = useDoctors();
    const specialties = useSpecialties();

    const [searchText, setSearchText] = useState("");
    const [selectedSpecialty, setSelectedSpecialty] = useState<string>(params.specialty || "");
    const [filterPresential, setFilterPresential] = useState(false);
    const [filterTeleconsultation, setFilterTeleconsultation] = useState(false);
    const [filterFavorites, setFilterFavorites] = useState(false);
    const [sortBy, setSortBy] = useState<DoctorSortBy>("name");
    const [showFilterModal, setShowFilterModal] = useState(false);

    // Com a localização do usuário, a lista já vem ordenada por distância do backend
    useEffect(() => {
        if (hasLocation) setSortBy("distance");
    }, [hasLocation]);

    // Só mostra chips de especialidades que têm algum médico na lista
    const availableSpecialties = useMemo(() => {
        const inUse = new Set(doctors.flatMap((doctor) => doctor.specialties));
        return specialties.map((s) => s.name).filter((name) => inUse.has(name));
    }, [doctors, specialties]);

    const filteredDoctors = useMemo(() => {
        const search = searchText.toLowerCase();

        let result = doctors.filter((doctor) => {
            const matchesSearch =
                doctor.name.toLowerCase().includes(search) ||
                doctor.specialties.some((specialty) => specialty.toLowerCase().includes(search));

            const matchesSpecialty = !selectedSpecialty || doctor.specialties.includes(selectedSpecialty);

            let matchesConsultationType = true;
            if (filterPresential || filterTeleconsultation) {
                matchesConsultationType =
                    (filterPresential && doctor.presentialConsultation) ||
                    (filterTeleconsultation && doctor.teleconsultation);
            }

            const matchesFavorites = !filterFavorites || doctor.isFavorite;

            return matchesSearch && matchesSpecialty && matchesConsultationType && matchesFavorites;
        });

        // Sort (médicos sem distância, por não terem endereço, ficam no fim)
        if (sortBy === "distance") {
            result = [...result].sort(
                (a, b) => (a.distance ?? Number.POSITIVE_INFINITY) - (b.distance ?? Number.POSITIVE_INFINITY)
            );
        } else if (sortBy === "price") {
            // só a teleconsulta tem preço no app: quem atende apenas presencial vai para o fim
            result = [...result].sort(
                (a, b) =>
                    (a.teleconsultationPrice ?? Number.POSITIVE_INFINITY) -
                        (b.teleconsultationPrice ?? Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name)
            );
        } else {
            result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        }

        return result;
    }, [doctors, searchText, selectedSpecialty, filterPresential, filterTeleconsultation, filterFavorites, sortBy]);

    const handleSelectDoctor = (doctor: Doctor) => {
        router.push({
            pathname: "/(doctor)/[id]",
            params: { id: doctor.id },
        } as any);
    };

    const handleScheduleConsultation = (doctor: Doctor) => {
        router.push({
            pathname: "/(appointment)/book",
            params: { doctorId: doctor.id, doctorName: doctor.name },
        });
    };

    const handleClearSearch = () => {
        setSearchText("");
        setSelectedSpecialty("");
        setFilterPresential(false);
        setFilterTeleconsultation(false);
        setFilterFavorites(false);
    };

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (filterPresential) count++;
        if (filterTeleconsultation) count++;
        if (filterFavorites) count++;
        if (sortBy !== "name") count++;
        return count;
    }, [filterPresential, filterTeleconsultation, filterFavorites, sortBy]);

    return (
        <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ backgroundColor: theme.surfaceAlt }}
        >
            {/* Header */}
            <FindDoctorHeader
                onFilterPress={() => setShowFilterModal(true)}
                activeFiltersCount={activeFiltersCount}
            />

            {/* Main Content */}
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
                <SpecialtyFilterSection
                    specialties={availableSpecialties}
                    selectedSpecialty={selectedSpecialty}
                    onSelectSpecialty={setSelectedSpecialty}
                />

                {/* Doctor List */}
                {status === "loading" && doctors.length === 0 ? (
                    <View className="items-center justify-center py-16">
                        <Loading />
                    </View>
                ) : status === "error" ? (
                    <View className="items-center justify-center py-16">
                        <Text
                            className="text-sm text-center"
                            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                        >
                            Não foi possível carregar os médicos.
                        </Text>
                        <Pressable onPress={reload} className="mt-2 py-2">
                            <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                Tentar novamente
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <DoctorListSection
                        doctors={filteredDoctors}
                        sortBy={sortBy}
                        showActiveFilters={!!(searchText || selectedSpecialty || filterPresential || filterTeleconsultation || filterFavorites)}
                        onClearFilters={handleClearSearch}
                        onSelectDoctor={handleSelectDoctor}
                        onScheduleConsultation={handleScheduleConsultation}
                        onToggleFavorite={toggleFavorite}
                    />
                )}
            </ScrollView>

            {/* Bottom Navigation */}
            <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
                <HomeBottomNav activeKey="doctor" />
            </View>

            {/* Filter Modal */}
            <FilterModal
                visible={showFilterModal}
                onClose={() => setShowFilterModal(false)}
                filterPresential={filterPresential}
                onFilterPresentialChange={setFilterPresential}
                filterTeleconsultation={filterTeleconsultation}
                onFilterTeleconsultationChange={setFilterTeleconsultation}
                filterFavorites={filterFavorites}
                onFilterFavoritesChange={setFilterFavorites}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                onClearFilters={() => {
                    setFilterPresential(false);
                    setFilterTeleconsultation(false);
                    setFilterFavorites(false);
                    setSortBy("name");
                }}
            />
        </KeyboardAvoidingView>
    );
};
