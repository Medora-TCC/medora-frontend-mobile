import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Doctor } from "../types/doctor";
import { Avatar } from "@/shared/components/Avatar";
import { View, Text, ScrollView, Pressable } from "react-native";


type SuggestedDoctorsProps = {
    currentDoctor: Doctor;
    allDoctors: Doctor[];
    onSelectDoctor: (doctor: Doctor) => void;
};

export const SuggestedDoctors = ({
    currentDoctor,
    allDoctors,
    onSelectDoctor,
}: SuggestedDoctorsProps) => {
    const theme = useTheme();

    // Médicos com pelo menos uma especialidade em comum, exceto o atual
    const suggestedDoctors = allDoctors.filter(
        (doc) =>
            doc.id !== currentDoctor.id &&
            doc.specialties.some((specialty) => currentDoctor.specialties.includes(specialty))
    );

    if (suggestedDoctors.length === 0) return null;

    return (
        <View className="mb-6">
            <View className="px-4 mb-4">
                <Text
                    className="text-lg"
                    style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
                >
                    Médicos Sugeridos
                </Text>
                <Text
                    className="text-xs mt-1"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                >
                    Com especialidades em comum
                </Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="gap-3"
                contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
                {suggestedDoctors.map((doctor) => (
                    <Pressable
                        key={doctor.id}
                        onPress={() => onSelectDoctor(doctor)}
                        className="rounded-lg border p-3 items-center"
                        style={{
                            width: 140,
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                        }}
                    >
                        {/* Image */}
                        <View className="mb-2">
                            <Avatar name={doctor.name} uri={doctor.image} size="md" />
                        </View>

                        {/* Name */}
                        <Text
                            className="text-sm text-center font-semibold"
                            numberOfLines={2}
                            style={{ color: theme.textPrimary, fontFamily: fonts.body }}
                        >
                            {doctor.name.split(" ").slice(0, 2).join(" ")}
                        </Text>


                    </Pressable>
                ))}
            </ScrollView>
        </View>
    );
};
