import { Doctor } from "../types/doctor";
import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Button } from "@/shared/components/Button";
import { Image, Pressable, Text, View } from "react-native";
import { Heart, MapPin, Star } from "lucide-react-native";

type DoctorCardProps = {
    doctor: Doctor;
    onPress: () => void;
    onSchedule: () => void;
    onToggleFavorite: (doctorId: string) => void;
};

export const DoctorCard = ({
    doctor,
    onPress,
    onSchedule,
    onToggleFavorite,
}: DoctorCardProps) => {
    const theme = useTheme();

    return (
        <Pressable
            onPress={onPress}
            className="rounded-lg overflow-hidden mb-4 border"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
            {/* Header with Doctor Info */}
            <View className="p-4 flex-row items-start gap-4">
                {/* Doctor Image */}
                <Image
                    source={{ uri: doctor.image }}
                    className="w-16 h-16 rounded-full"
                />

                {/* Doctor Info */}
                <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                        <Text
                            style={{
                                color: theme.textPrimary,
                                fontFamily: fonts.heading,
                                fontSize: 16,
                            }}
                            className="font-semibold flex-1"
                        >
                            {doctor.name}
                        </Text>
                        <Pressable
                            onPress={() => onToggleFavorite(doctor.id)}
                            className="ml-2"
                        >
                            <Heart
                                size={24}
                                color={doctor.isFavorite ? theme.primary : theme.textSecondary}
                                fill={doctor.isFavorite ? theme.primary : "none"}
                            />
                        </Pressable>
                    </View>

                    <Text
                        style={{
                            color: theme.primary,
                            fontFamily: fonts.body,
                            fontSize: 13,
                        }}
                        className="mb-2"
                    >
                        {doctor.specialty}
                    </Text>

                    {/* Rating and Experience */}
                    <View className="flex-row items-center gap-3 mb-2">
                        <View className="flex-row items-center gap-1">
                            <Star size={14} color={theme.primary} fill={theme.primary} />
                            <Text
                                style={{
                                    color: theme.textPrimary,
                                    fontFamily: fonts.body,
                                    fontSize: 12,
                                }}
                            >
                                {doctor.rating} ({doctor.reviewCount})
                            </Text>
                        </View>

                        <View className="bg-green-100 px-2 py-1 rounded">
                            <Text
                                style={{
                                    color: "#16a34a",
                                    fontFamily: fonts.body,
                                    fontSize: 11,
                                }}
                            >
                                {doctor.yearsOfExperience} years
                            </Text>
                        </View>
                    </View>

                    {/* Location */}
                    <View className="flex-row items-center gap-1">
                        <MapPin size={12} color={theme.textSecondary} />
                        <Text
                            style={{
                                color: theme.textSecondary,
                                fontFamily: fonts.body,
                                fontSize: 11,
                            }}
                            numberOfLines={1}
                        >
                            {doctor.location}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Consultation Button */}
            <View className="px-4 pb-4">
                <Button
                    title="Consulta"
                    onPress={onSchedule}
                    variant="primary"
                />
            </View>
        </Pressable>
    );
};
