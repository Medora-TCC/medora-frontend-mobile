import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Heart from "lucide-react-native/icons/heart";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Doctor } from "../types/doctor";

type DoctorHeroSectionProps = {
    doctor: Doctor;
    onBack: () => void;
    onToggleFavorite: (doctorId: string) => void;
};

const BANNER_HEIGHT = 112;
const AVATAR_OVERLAP = 48;

// capa colorida com a foto (ou iniciais) sobreposta embaixo, como no LinkedIn
export const DoctorHeroSection = ({ doctor, onBack, onToggleFavorite }: DoctorHeroSectionProps) => {
    const theme = useTheme();
    const { t } = useTranslation("common");
    // os botões ficam sobre a capa, logo abaixo da barra do celular
    const insets = useSafeAreaInsets();

    return (
        <View>
            <View
                className="w-full overflow-hidden"
                style={{ height: insets.top + BANNER_HEIGHT, backgroundColor: theme.primary }}
            >
                {/* círculos decorativos para a capa não ficar chapada */}
                <View
                    className="absolute rounded-full"
                    style={{ width: 220, height: 220, right: -60, top: -80, backgroundColor: theme.textInverse, opacity: 0.08 }}
                />
                <View
                    className="absolute rounded-full"
                    style={{ width: 140, height: 140, left: -40, bottom: -70, backgroundColor: theme.textInverse, opacity: 0.08 }}
                />
            </View>

            <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={t("a11y.back")}
                className="absolute left-4 h-10 w-10 items-center justify-center rounded-full"
                style={{ top: insets.top + 8, backgroundColor: theme.surface }}
            >
                <ArrowLeft size={20} color={theme.textPrimary} />
            </Pressable>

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

            <View className="px-4" style={{ marginTop: -AVATAR_OVERLAP }}>
                <View className="self-start rounded-full p-1" style={{ backgroundColor: theme.surface }}>
                    <Avatar name={doctor.name} uri={doctor.image} size="xl" />
                </View>
            </View>
        </View>
    );
};
