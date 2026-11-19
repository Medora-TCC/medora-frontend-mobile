import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Input } from "@/shared/components/Input";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { DoctorListSection } from "../components/DoctorListSection";
import { FilterModal } from "../components/FilterModal";
import { FindDoctorHeader } from "../components/FindDoctorHeader";
import { SpecialtyFilterSection } from "../components/SpecialtyFilterSection";
import { useDoctors } from "../hooks/useDoctors";
import { useSpecialties } from "../hooks/useSpecialties";
import { Doctor, DoctorSortBy } from "../types/doctor";
import { LocationIssue } from "../utils/userLocation";

// Sem localização a lista funciona, mas sem distância: o aviso diz por quê e como resolver
// a localização bloqueada só se resolve nas configurações do aparelho; os textos ficam em search.location
const OPENS_SETTINGS: Record<LocationIssue, boolean> = {
    denied: false,
    blocked: true,
    disabled: false,
    unavailable: false,
};

export const FindDoctorScreen = () => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");
    const specialtyLabel = useSpecialtyLabel();
    const router = useRouter();
    const params = useLocalSearchParams<{ specialty?: string }>();

    const { doctors, status, hasLocation, locationIssue, reload, refresh, refreshing, retryLocation, toggleFavorite } =
        useDoctors();
    const locationNotice = locationIssue
        ? {
              text: t(`search.location.${locationIssue}.text`),
              action: t(`search.location.${locationIssue}.action`),
              opensSettings: OPENS_SETTINGS[locationIssue],
          }
        : undefined;
    const specialties = useSpecialties();

    const [searchText, setSearchText] = useState("");
    const [selectedSpecialty, setSelectedSpecialty] = useState<string>(params.specialty || "");

    // a busca é uma aba e continua montada: a especialidade escolhida no início chega por parâmetro
    useEffect(() => {
        if (params.specialty !== undefined) setSelectedSpecialty(params.specialty);
    }, [params.specialty]);
    const [filterPresential, setFilterPresential] = useState(false);
    const [filterTeleconsultation, setFilterTeleconsultation] = useState(false);
    const [filterFavorites, setFilterFavorites] = useState(false);
    // sem escolha do usuário, ordena por distância quando há localização (a lista já vem assim do backend)
    const [chosenSortBy, setSortBy] = useState<DoctorSortBy | undefined>();
    const sortBy: DoctorSortBy = chosenSortBy ?? (hasLocation ? "distance" : "name");
    const [showFilterModal, setShowFilterModal] = useState(false);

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
                doctor.specialties.some((specialty) => specialtyLabel(specialty).toLowerCase().includes(search));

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
    }, [doctors, searchText, selectedSpecialty, filterPresential, filterTeleconsultation, filterFavorites, sortBy, specialtyLabel]);

    const handleSelectDoctor = (doctor: Doctor) => {
        router.push({
            pathname: "/(doctor)/[id]",
            params: { id: doctor.id },
        } as any);
    };

    const handleScheduleConsultation = (doctor: Doctor) => {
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
        if (chosenSortBy) count++;
        return count;
    }, [filterPresential, filterTeleconsultation, filterFavorites, chosenSortBy]);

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
            <ScrollView
                className="flex-1 px-4 pt-4"
                style={{ backgroundColor: theme.surfaceAlt }}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        tintColor={theme.primary}
                        colors={[theme.primary]}
                    />
                }
            >
                {/* Search Input */}
                <View className="mb-4">
                    <Input
                        placeholder={t("search.placeholder")}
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

                {locationNotice && (
                    <View className="mb-4 p-3 rounded-lg" style={{ backgroundColor: theme.surface }}>
                        <Text className="text-xs" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                            {locationNotice.text}
                        </Text>
                        <Pressable
                            onPress={locationNotice.opensSettings ? () => Linking.openSettings() : retryLocation}
                            className="mt-1 py-1 self-start"
                        >
                            <Text className="text-xs" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                {locationNotice.action}
                            </Text>
                        </Pressable>
                    </View>
                )}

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
                            {t("search.loadError")}
                        </Text>
                        <Pressable onPress={reload} className="mt-2 py-2">
                            <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                {t("retry")}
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
                    setSortBy(undefined);
                }}
            />
        </KeyboardAvoidingView>
    );
};
