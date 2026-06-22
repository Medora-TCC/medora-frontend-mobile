import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Input } from "@/shared/components/Input";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useMemo, useEffect } from "react";
import { measure } from "@/shared/perf/measure";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { DoctorListSection } from "../components/DoctorListSection";
import { FilterModal } from "../components/FilterModal";
import { FindDoctorHeader } from "../components/FindDoctorHeader";
import { SpecialtyFilterSection } from "../components/SpecialtyFilterSection";
import { DOCTORS_MOCK } from "../data/doctors.mock";
import { Doctor } from "../types/doctor";
import { calculateDistance } from "../utils/distance";

export const FindDoctorScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const params = useLocalSearchParams<{ specialty?: string }>();

    /* User location (Curitiba as default - TODO: implement geolocation) */
    const userLocation = { latitude: -25.4284, longitude: -49.2733 };

    const [doctors, setDoctors] = useState<Doctor[]>(() => {
        // Calculate distance for each doctor
        return DOCTORS_MOCK.map((doctor) => ({
            ...doctor,
            distance: calculateDistance(
                userLocation.latitude,
                userLocation.longitude,
                doctor.latitude,
                doctor.longitude
            ),
        }));
    });

    // RNF06: baseline measurement for doctor list load. Wraps the (currently
    // synchronous) mock load so it yields real numbers once a backend fetch
    // replaces the mock.
    useEffect(() => {
        void measure("doctors.list.load", async () => doctors);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [searchText, setSearchText] = useState("");
    const [selectedSpecialty, setSelectedSpecialty] = useState<string>(params.specialty || "");
    const [filterPresential, setFilterPresential] = useState(false);
    const [filterTeleconsultation, setFilterTeleconsultation] = useState(false);
    const [filterFavorites, setFilterFavorites] = useState(false);
    const [sortBy, setSortBy] = useState<"distance" | "name">("name");
    const [showFilterModal, setShowFilterModal] = useState(false);

    const filteredDoctors = useMemo(() => {
        let result = doctors.filter((doctor) => {
            const matchesSearch =
                doctor.name.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.specialty.toLowerCase().includes(searchText.toLowerCase());

            const matchesSpecialty = !selectedSpecialty || doctor.specialty === selectedSpecialty;

            let matchesConsultationType = true;
            if (filterPresential || filterTeleconsultation) {
                matchesConsultationType =
                    (filterPresential && doctor.presentialConsultation) ||
                    (filterTeleconsultation && doctor.teleconsultation);
            }

            const matchesFavorites = !filterFavorites || doctor.isFavorite;

            return matchesSearch && matchesSpecialty && matchesConsultationType && matchesFavorites;
        });

        // Sort
        if (sortBy === "distance") {
            result.sort((a, b) => (a.distance || 0) - (b.distance || 0));
        } else {
            result.sort((a, b) => a.name.localeCompare(b.name));
        }

        return result;
    }, [doctors, searchText, selectedSpecialty, filterPresential, filterTeleconsultation, filterFavorites, sortBy]);

    const handleToggleFavorite = (doctorId: string) => {
        setDoctors(
            doctors.map((doc) =>
                doc.id === doctorId ? { ...doc, isFavorite: !doc.isFavorite } : doc
            )
        );
    };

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
                    selectedSpecialty={selectedSpecialty}
                    onSelectSpecialty={setSelectedSpecialty}
                />

                {/* Doctor List */}
                <DoctorListSection
                    doctors={filteredDoctors}
                    sortBy={sortBy}
                    showActiveFilters={!!(searchText || selectedSpecialty || filterPresential || filterTeleconsultation || filterFavorites)}
                    onClearFilters={handleClearSearch}
                    onSelectDoctor={handleSelectDoctor}
                    onScheduleConsultation={handleScheduleConsultation}
                    onToggleFavorite={handleToggleFavorite}
                />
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
