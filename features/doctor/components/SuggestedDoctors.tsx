import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Doctor } from "../types/doctor";
import { View, Text, ScrollView, Pressable, Image } from "react-native";
import { Star } from "lucide-react-native";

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

    // Filter doctors with same specialty, excluding current
    const suggestedDoctors = allDoctors.filter(
        (doc) => doc.specialty === currentDoctor.specialty && doc.id !== currentDoctor.id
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
                    Outros {currentDoctor.specialty}s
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
                        <Image
                            source={{ uri: doctor.image }}
                            className="w-12 h-12 rounded-full mb-2"
                        />

                        {/* Name */}
                        <Text
                            className="text-sm text-center font-semibold"
                            numberOfLines={2}
                            style={{ color: theme.textPrimary, fontFamily: fonts.body }}
                        >
                            {doctor.name.split(" ").slice(0, 2).join(" ")}
                        </Text>

                        {/* Rating */}
                        <View className="flex-row items-center gap-1 mt-2">
                            <Star size={12} color={theme.primary} fill={theme.primary} />
                            <Text
                                className="text-xs"
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.body,
                                }}
                            >
                                {doctor.rating.toFixed(1)}
                            </Text>
                        </View>

                        {/* Reviews */}
                        <Text
                            className="text-xs mt-1"
                            style={{
                                color: theme.textMuted,
                                fontFamily: fonts.body,
                            }}
                        >
                            ({doctor.reviewCount})
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>
        </View>
    );
};
