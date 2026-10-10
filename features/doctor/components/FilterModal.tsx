import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import Check from "lucide-react-native/icons/check";
import X from "lucide-react-native/icons/x";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";

type FilterModalProps = {
    visible: boolean;
    onClose: () => void;
    filterPresential: boolean;
    onFilterPresentialChange: (value: boolean) => void;
    filterTeleconsultation: boolean;
    onFilterTeleconsultationChange: (value: boolean) => void;
    filterFavorites?: boolean;
    onFilterFavoritesChange?: (value: boolean) => void;
    sortBy: "distance" | "name";
    onSortByChange: (value: "distance" | "name") => void;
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
    const { t } = useTranslation("common");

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
                                Filtros
                            </Text>
                            <Pressable
                                onPress={onClose}
                                accessibilityRole="button"
                                accessibilityLabel={t("a11y.close")}
                            >
                                <X size={24} color={theme.textPrimary} />
                            </Pressable>
                        </View>

                        {/* Consultation Type Filter */}
                        <View className="mb-8">
                            <Text
                                className="text-sm mb-3"
                                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                            >
                                Tipo de Consulta
                            </Text>
                            <View className="gap-3">
                                <Pressable
                                    onPress={() => onFilterPresentialChange(!filterPresential)}
                                    className="flex-row items-center gap-3 p-4 rounded-lg border"
                                    style={{
                                        backgroundColor: filterPresential ? theme.primarySubtle : theme.surfaceRaised,
                                        borderColor: filterPresential ? theme.primary : theme.border,
                                    }}
                                >
                                    <View
                                        className="w-6 h-6 rounded border-2 items-center justify-center"
                                        style={{
                                            borderColor: filterPresential ? theme.primary : theme.border,
                                            backgroundColor: filterPresential ? theme.primary : "transparent",
                                        }}
                                    >
                                        {filterPresential && <Check size={16} color={theme.textInverse} />}
                                    </View>
                                    <Text
                                        style={{
                                            color: theme.textPrimary,
                                            fontFamily: fonts.body,
                                            fontSize: 14,
                                        }}
                                    >
                                        Presencial
                                    </Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => onFilterTeleconsultationChange(!filterTeleconsultation)}
                                    className="flex-row items-center gap-3 p-4 rounded-lg border"
                                    style={{
                                        backgroundColor: filterTeleconsultation ? theme.primarySubtle : theme.surfaceRaised,
                                        borderColor: filterTeleconsultation ? theme.primary : theme.border,
                                    }}
                                >
                                    <View
                                        className="w-6 h-6 rounded border-2 items-center justify-center"
                                        style={{
                                            borderColor: filterTeleconsultation ? theme.primary : theme.border,
                                            backgroundColor: filterTeleconsultation ? theme.primary : "transparent",
                                        }}
                                    >
                                        {filterTeleconsultation && <Check size={16} color={theme.textInverse} />}
                                    </View>
                                    <Text
                                        style={{
                                            color: theme.textPrimary,
                                            fontFamily: fonts.body,
                                            fontSize: 14,
                                        }}
                                    >
                                        Teleconsulta
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        {/* Favorites Filter */}
                        <View className="mb-8">
                            <Text
                                className="text-sm mb-3"
                                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                            >
                                Mostrar
                            </Text>
                            <View>
                                <Pressable
                                    onPress={() => onFilterFavoritesChange && onFilterFavoritesChange(!filterFavorites)}
                                    className="flex-row items-center gap-3 p-4 rounded-lg border"
                                    style={{
                                        backgroundColor: filterFavorites ? theme.primarySubtle : theme.surfaceRaised,
                                        borderColor: filterFavorites ? theme.primary : theme.border,
                                    }}
                                >
                                    <View
                                        className="w-6 h-6 rounded border-2 items-center justify-center"
                                        style={{
                                            borderColor: filterFavorites ? theme.primary : theme.border,
                                            backgroundColor: filterFavorites ? theme.primary : "transparent",
                                        }}
                                    >
                                        {filterFavorites && <Check size={16} color={theme.textInverse} />}
                                    </View>
                                    <Text
                                        style={{
                                            color: theme.textPrimary,
                                            fontFamily: fonts.body,
                                            fontSize: 14,
                                        }}
                                    >
                                        Apenas Favoritos
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        {/* Sort Options */}
                        <View className="mb-8">
                            <Text
                                className="text-sm mb-3"
                                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                            >
                                Ordenar Por
                            </Text>
                            <View className="flex-row gap-3">
                                <Pressable
                                    onPress={() => onSortByChange("name")}
                                    className="flex-1 p-4 rounded-lg border"
                                    style={{
                                        backgroundColor: sortBy === "name" ? theme.primary : theme.surfaceRaised,
                                        borderColor: sortBy === "name" ? theme.primary : theme.border,
                                    }}
                                >
                                    <Text
                                        className="text-center"
                                        style={{
                                            color: sortBy === "name" ? theme.textInverse : theme.textPrimary,
                                            fontFamily: fonts.body,
                                            fontSize: 13,
                                        }}
                                    >
                                        Nome
                                    </Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => onSortByChange("distance")}
                                    className="flex-1 p-4 rounded-lg border"
                                    style={{
                                        backgroundColor: sortBy === "distance" ? theme.primary : theme.surfaceRaised,
                                        borderColor: sortBy === "distance" ? theme.primary : theme.border,
                                    }}
                                >
                                    <Text
                                        className="text-center"
                                        style={{
                                            color: sortBy === "distance" ? theme.textInverse : theme.textPrimary,
                                            fontFamily: fonts.body,
                                            fontSize: 13,
                                        }}
                                    >
                                        Distância
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        {/* Action Buttons */}
                        <View className="gap-3 pb-6">
                            <Button title="Aplicar" onPress={onClose} />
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
                                    Limpar Filtros
                                </Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};
