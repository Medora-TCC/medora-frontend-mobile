import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";

type SpecialtyFilterSectionProps = {
    specialties: string[];
    selectedSpecialty: string;
    onSelectSpecialty: (specialty: string) => void;
};

export const SpecialtyFilterSection = ({ specialties, selectedSpecialty, onSelectSpecialty }: SpecialtyFilterSectionProps) => {
    const theme = useTheme();
    const { t } = useTranslation("doctor");
    const specialtyLabel = useSpecialtyLabel();

    if (specialties.length === 0) return null;

    return (
        <View className="mb-6">
            <Text
                className="text-sm mb-2"
                style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
                {t("search.specialties")}
            </Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="gap-2"
                contentContainerStyle={{ gap: 8 }}
            >
                {specialties.map((specialty) => (
                    <Pressable
                        key={specialty}
                        onPress={() =>
                            onSelectSpecialty(selectedSpecialty === specialty ? "" : specialty)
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
                            {specialtyLabel(specialty)}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>
        </View>
    );
};
