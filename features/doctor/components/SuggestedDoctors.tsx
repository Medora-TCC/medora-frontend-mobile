import { useTheme } from "@/providers/ThemeProvider";
import { Avatar } from "@/shared/components/Avatar";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Doctor } from "../types/doctor";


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
    const { t } = useTranslation("doctor");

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
                    {t("search.suggested")}
                </Text>
                <Text
                    className="text-xs mt-1"
                    style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                >
                    {t("search.suggestedSubtitle")}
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
