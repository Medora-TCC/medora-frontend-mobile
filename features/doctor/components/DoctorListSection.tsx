import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import X from "lucide-react-native/icons/x";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Doctor, DoctorSortBy } from "../types/doctor";
import { DoctorCard } from "./DoctorCard";

type DoctorListSectionProps = {
    doctors: Doctor[];
    sortBy: DoctorSortBy;
    showActiveFilters: boolean;
    onClearFilters: () => void;
    onSelectDoctor: (doctor: Doctor) => void;
    onScheduleConsultation: (doctor: Doctor) => void;
    onToggleFavorite: (doctorId: string) => void;
};

export const DoctorListSection = ({
    doctors,
    sortBy,
    showActiveFilters,
    onClearFilters,
    onSelectDoctor,
    onScheduleConsultation,
    onToggleFavorite,
}: DoctorListSectionProps) => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");

    return (
        <>
            {/* Active Filters Count */}
            {showActiveFilters && (
                <View className="mb-4 flex-row items-center justify-between">
                    <Text
                        style={{
                            color: theme.textSecondary,
                            fontFamily: fonts.body,
                            fontSize: 12,
                        }}
                    >
                        {doctors.length} doutor(es) encontrado(s)
                    </Text>
                    <Pressable
                        onPress={onClearFilters}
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
                            {t("search.filters.clear")}
                        </Text>
                    </Pressable>
                </View>
            )}

            {/* Doctor List */}
            {doctors.length > 0 ? (
                <View className="pb-8">
                    {doctors.map((doctor) => (
                        <DoctorCard
                            key={doctor.id}
                            doctor={doctor}
                            onPress={() => onSelectDoctor(doctor)}
                            onSchedule={() => onScheduleConsultation(doctor)}
                            onToggleFavorite={onToggleFavorite}
                            showDistance={sortBy === "distance"}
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
                        {t("search.empty")}
                    </Text>
                </View>
            )}
        </>
    );
};
