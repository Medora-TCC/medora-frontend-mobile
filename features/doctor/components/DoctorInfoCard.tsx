import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Doctor } from "../types/doctor";
import { View, Text } from "react-native";
import { Star, MapPin } from "lucide-react-native";

type DoctorInfoCardProps = {
    doctor: Doctor;
};

export const DoctorInfoCard = ({ doctor }: DoctorInfoCardProps) => {
    const theme = useTheme();

    return (
        <View
            className="mx-4 -mt-12 rounded-lg border p-4 mb-4"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
            {/* Name and Specialty */}
            <Text
                className="text-xl mb-1"
                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
                {doctor.name}
            </Text>

            <Text
                className="mb-3"
                style={{ color: theme.primary, fontFamily: fonts.body, fontSize: 13 }}
            >
                {doctor.specialty}
            </Text>

            {/* Rating */}
            <View className="flex-row items-center gap-2 mb-3">
                <View className="flex-row items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                            key={star}
                            size={16}
                            color={star <= Math.round(doctor.rating) ? theme.primary : theme.border}
                            fill={star <= Math.round(doctor.rating) ? theme.primary : "none"}
                        />
                    ))}
                </View>
                <Text
                    className="ml-1"
                    style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 13 }}
                >
                    {doctor.rating.toFixed(1)} ({doctor.reviewCount})
                </Text>
            </View>

            {/* Location */}
            <View className="flex-row items-center gap-2">
                <MapPin size={16} color={theme.textSecondary} />
                <Text
                    className="flex-1"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 12 }}
                >
                    {doctor.location}
                </Text>
            </View>
        </View>
    );
};
