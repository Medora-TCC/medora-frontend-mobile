import { useTheme } from "@/providers/ThemeProvider";
import { Doctor } from "../types/doctor";
import { Image, Pressable, View } from "react-native";
import { ArrowLeft, Heart } from "lucide-react-native";

type DoctorHeroSectionProps = {
    doctor: Doctor;
    onBack: () => void;
    onToggleFavorite: (doctorId: string) => void;
};

export const DoctorHeroSection = ({
    doctor,
    onBack,
    onToggleFavorite,
}: DoctorHeroSectionProps) => {
    const theme = useTheme();

    return (
        <View className="relative">
            {/* Hero Image */}
            <Image
                source={{ uri: doctor.image }}
                className="w-full"
                style={{ height: 240 }}
            />

            {/* Back Button */}
            <Pressable
                onPress={onBack}
                className="absolute left-4 top-6 h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.surface }}
            >
                <ArrowLeft size={20} color={theme.textPrimary} />
            </Pressable>

            {/* Favorite Button */}
            <Pressable
                onPress={() => onToggleFavorite(doctor.id)}
                className="absolute right-4 top-6 h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.surface }}
            >
                <Heart
                    size={20}
                    color={doctor.isFavorite ? theme.primary : theme.textSecondary}
                    fill={doctor.isFavorite ? theme.primary : "none"}
                />
            </Pressable>
        </View>
    );
};
