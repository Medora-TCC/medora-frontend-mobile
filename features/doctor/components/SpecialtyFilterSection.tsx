import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SPECIALTIES_MOCK } from "../data/doctors.mock";

type SpecialtyFilterSectionProps = {
    selectedSpecialty: string;
    onSelectSpecialty: (specialty: string) => void;
};

export const SpecialtyFilterSection = ({ selectedSpecialty, onSelectSpecialty }: SpecialtyFilterSectionProps) => {
    const theme = useTheme();

    return (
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
                            {specialty}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>
        </View>
    );
};
