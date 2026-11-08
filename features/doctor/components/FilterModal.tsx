import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import X from "lucide-react-native/icons/x";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { DoctorSortBy } from "../types/doctor";

type Option<T extends string> = { key: T; label: string };

type ConsultationType = "all" | "presential" | "teleconsultation";

const CONSULTATION_TYPE_OPTIONS: Option<ConsultationType>[] = [
    { key: "all", label: "search.filters.allTypes" },
    { key: "presential", label: "search.filters.presential" },
    { key: "teleconsultation", label: "search.filters.teleconsultation" },
];

const SHOW_OPTIONS: Option<"all" | "favorites">[] = [
    { key: "all", label: "search.filters.allDoctors" },
    { key: "favorites", label: "search.filters.favorites" },
];

const SORT_OPTIONS: Option<DoctorSortBy>[] = [
    { key: "name", label: "search.filters.name" },
    { key: "distance", label: "search.filters.distance" },
    { key: "price", label: "search.filters.price" },
];

type OptionGroupProps<T extends string> = {
    title: string;
    options: Option<T>[];
    selected: T;
    onSelect: (key: T) => void;
};

// Todos os filtros seguem o mesmo padrão: uma linha de botões em que só um fica marcado
const OptionGroup = <T extends string>({ title, options, selected, onSelect }: OptionGroupProps<T>) => {
    const theme = useTheme();
    // label guarda a chave de tradução
    const { t } = useTranslation("doctor");

    return (
        <View className="mb-8">
            <Text className="text-sm mb-3" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                {title}
            </Text>
            <View className="flex-row gap-3">
                {options.map(({ key, label }) => (
                    <Pressable
                        key={key}
                        onPress={() => onSelect(key)}
                        className="flex-1 px-2 py-4 rounded-lg border"
                        accessibilityRole="button"
                        accessibilityState={{ selected: selected === key }}
                        style={{
                            backgroundColor: selected === key ? theme.primary : theme.surfaceRaised,
                            borderColor: selected === key ? theme.primary : theme.border,
                        }}
                    >
                        <Text
                            className="text-center"
                            style={{
                                color: selected === key ? theme.textInverse : theme.textPrimary,
                                fontFamily: fonts.body,
                                fontSize: 13,
                            }}
                        >
                            {t(label)}
                        </Text>
                    </Pressable>
                ))}
            </View>
        </View>
    );
};

type FilterModalProps = {
    visible: boolean;
    onClose: () => void;
    filterPresential: boolean;
    onFilterPresentialChange: (value: boolean) => void;
    filterTeleconsultation: boolean;
    onFilterTeleconsultationChange: (value: boolean) => void;
    filterFavorites?: boolean;
    onFilterFavoritesChange?: (value: boolean) => void;
    sortBy: DoctorSortBy;
    onSortByChange: (value: DoctorSortBy) => void;
    onClearFilters: () => void;
};

export const FilterModal = ({
    visible,
    onClose,
    filterPresential,
    onFilterPresentialChange,
    filterTeleconsultation,
    onFilterTeleconsultationChange,
    filterFavorites,
    onFilterFavoritesChange,
    sortBy,
    onSortByChange,
    onClearFilters,
}: FilterModalProps) => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");

    // os dois marcados equivalem a não filtrar
    const consultationType: ConsultationType =
        filterPresential === filterTeleconsultation ? "all" : filterPresential ? "presential" : "teleconsultation";

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            >
                <Pressable className="flex-1" onPress={onClose} />
                <View
                    className="rounded-t-3xl pt-6 pb-8"
                    style={{ backgroundColor: theme.surface, maxHeight: "80%" }}
                >
                    <ScrollView showsVerticalScrollIndicator={false} className="px-4">
                        {/* Header */}
                        <View className="flex-row items-center justify-between mb-6">
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.heading,
                                    fontSize: 18,
                                }}
                            >
                                {t("search.filters.title")}
                            </Text>
                            <Pressable
                                onPress={onClose}
                                accessibilityRole="button"
                                accessibilityLabel={t("common:a11y.close")}
                            >
                                <X size={24} color={theme.textPrimary} />
                            </Pressable>
                        </View>

                        <OptionGroup
                            title={t("search.filters.consultationType")}
                            options={CONSULTATION_TYPE_OPTIONS}
                            selected={consultationType}
                            onSelect={(key) => {
                                onFilterPresentialChange(key === "presential");
                                onFilterTeleconsultationChange(key === "teleconsultation");
                            }}
                        />

                        {onFilterFavoritesChange && (
                            <OptionGroup
                                title={t("search.filters.show")}
                                options={SHOW_OPTIONS}
                                selected={filterFavorites ? "favorites" : "all"}
                                onSelect={(key) => onFilterFavoritesChange(key === "favorites")}
                            />
                        )}

                        <OptionGroup title={t("search.filters.sortBy")} options={SORT_OPTIONS} selected={sortBy} onSelect={onSortByChange} />

                        {/* Action Buttons */}
                        <View className="gap-3 pb-6">
                            <Button title={t("search.filters.apply")} onPress={onClose} />
                            <Pressable
                                onPress={onClearFilters}
                                className="py-3 rounded-lg border"
                                style={{ borderColor: theme.border }}
                            >
                                <Text
                                    className="text-center"
                                    style={{
                                        color: theme.primary,
                                        fontFamily: fonts.body,
                                        fontSize: 14,
                                    }}
                                >
                                    {t("search.filters.clear")}
                                </Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};
