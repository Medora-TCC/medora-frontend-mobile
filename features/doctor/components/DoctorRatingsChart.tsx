import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Star from "lucide-react-native/icons/star";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";

type DoctorRatingsChartProps = {
    doctor: Doctor;
};

export const DoctorRatingsChart = ({ doctor }: DoctorRatingsChartProps) => {
    const theme = useTheme();
    const distribution = doctor.ratingDistribution;

    if (!distribution) return null;

    const total = Object.values(distribution).reduce((a, b) => a + b, 0);

    const ratingLevels = [
        { stars: 5, count: distribution.five },
        { stars: 4, count: distribution.four },
        { stars: 3, count: distribution.three },
        { stars: 2, count: distribution.two },
        { stars: 1, count: distribution.one },
    ];

    return (
        <View className="px-4 mb-6">
            <Text
                className="text-lg mb-4"
                style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
                Avaliações
            </Text>

            {ratingLevels.map((level, index) => {
                const percentage = total > 0 ? (level.count / total) * 100 : 0;

                return (
                    <View key={index} className="flex-row items-center gap-3 mb-3">
                        {/* Stars */}
                        <View className="flex-row gap-1 w-16">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    size={12}
                                    color={star <= level.stars ? theme.primary : theme.border}
                                    fill={star <= level.stars ? theme.primary : "none"}
                                />
                            ))}
                        </View>

                        {/* Progress Bar */}
                        <View
                            className="flex-1 h-2 rounded-full overflow-hidden"
                            style={{ backgroundColor: theme.surfaceRaised }}
                        >
                            <View
                                className="h-full rounded-full"
                                style={{
                                    width: `${percentage}%`,
                                    backgroundColor: theme.primary,
                                }}
                            />
                        </View>

                        {/* Count */}
                        <Text
                            className="w-8 text-right text-xs"
                            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
                        >
                            {level.count}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
};
