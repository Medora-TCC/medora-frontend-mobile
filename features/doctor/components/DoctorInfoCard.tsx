import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import MapPin from "lucide-react-native/icons/map-pin";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";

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

            {/* Location */}
            {doctor.location ? (
                <View className="flex-row items-center gap-2">
                    <MapPin size={16} color={theme.textSecondary} />
                    <Text
                        className="flex-1"
                        style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 12 }}
                    >
                        {doctor.location}
                    </Text>
                </View>
            ) : null}
        </View>
    );
};
