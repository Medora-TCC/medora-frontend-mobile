import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Heart from "lucide-react-native/icons/heart";
import { useTranslation } from "react-i18next";
import { Image, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Doctor } from "../types/doctor";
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
    const { t } = useTranslation("common");
    // os botões ficam sobre a foto, logo abaixo da barra do celular
    const insets = useSafeAreaInsets();

    return (
        <View className="relative">
            {/* Hero Image (sem foto cadastrada, mostra as iniciais) */}
            {doctor.image ? (
                <Image
                    source={{ uri: doctor.image }}
                    className="w-full"
                    style={{ height: 240 }}
                />
            ) : (
                <View
                    className="w-full items-center justify-center"
                    style={{ height: 240, backgroundColor: theme.primarySubtle }}
                >
                    <Avatar name={doctor.name} size="xl" bordered />
                </View>
            )}

            {/* Back Button */}
            <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={t("a11y.back")}
                className="absolute left-4 h-10 w-10 items-center justify-center rounded-full"
                style={{ top: insets.top + 8, backgroundColor: theme.surface }}
            >
                <ArrowLeft size={20} color={theme.textPrimary} />
            </Pressable>

            {/* Favorite Button */}
            <Pressable
                onPress={() => onToggleFavorite(doctor.id)}
                accessibilityRole="button"
                accessibilityLabel={t(doctor.isFavorite ? "a11y.unfavorite" : "a11y.favorite")}
                className="absolute right-4 h-10 w-10 items-center justify-center rounded-full"
                style={{ top: insets.top + 8, backgroundColor: theme.surface }}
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
