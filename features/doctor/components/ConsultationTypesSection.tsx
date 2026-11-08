import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { formatCurrency } from "@/shared/utils/currency";
import { LucideIcon } from "lucide-react-native";
import MapPin from "lucide-react-native/icons/map-pin";
import Video from "lucide-react-native/icons/video";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Doctor } from "../types/doctor";
import { DoctorProfileSection } from "./DoctorProfileSection";

type ConsultationTypesSectionProps = {
    doctor: Doctor;
};

export const ConsultationTypesSection = ({ doctor }: ConsultationTypesSectionProps) => {
    const { t } = useTranslation("doctor");

    if (!doctor.presentialConsultation && !doctor.teleconsultation) return null;

    return (
        <DoctorProfileSection title={t("sections.consultationTypes")}>
            <View className="gap-3">
                {doctor.presentialConsultation && (
                    <ConsultationRow
                        Icon={MapPin}
                        title={t("consultation.inPerson")}
                        description={doctor.location || t("consultation.noAddress")}
                    />
                )}
                {doctor.teleconsultation && (
                    <ConsultationRow
                        Icon={Video}
                        accent
                        title={t("consultation.telemedicine")}
                        description={t("consultation.videoCall")}
                        price={doctor.teleconsultationPrice}
                    />
                )}
            </View>
        </DoctorProfileSection>
    );
};

type ConsultationRowProps = {
    Icon: LucideIcon;
    title: string;
    description: string;
    price?: number;
    accent?: boolean;
};

const ConsultationRow = ({ Icon, title, description, price, accent }: ConsultationRowProps) => {
    const theme = useTheme();

    return (
        <View
            className="flex-row items-center gap-3 p-3 rounded-lg border"
            style={{ backgroundColor: theme.surfaceRaised, borderColor: theme.border }}
        >
            <Icon size={20} color={accent ? theme.accent : theme.primary} />
            <View className="flex-1">
                <Text style={{ color: theme.textPrimary, fontFamily: fonts.heading, fontSize: 14 }}>{title}</Text>
                <Text className="mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 12 }}>
                    {description}
                </Text>
            </View>
            {price != null && (
                <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold, fontSize: 14 }}>
                    {formatCurrency(price)}
                </Text>
            )}
        </View>
    );
};
