import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Stethoscope from "lucide-react-native/icons/stethoscope";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { DoctorProfile } from "../types/doctor";
import { DoctorProfileSection } from "./DoctorProfileSection";

export const DoctorSpecialtiesSection = ({ specialties }: { specialties: DoctorProfile["specialties"] }) => {
  const theme = useTheme();
  const { t } = useTranslation("doctor");
  const specialtyLabel = useSpecialtyLabel();

  if (specialties.length === 0) return null;

  return (
    <DoctorProfileSection title={t("sections.specialties")}>
      <View className="gap-3">
        {specialties.map((specialty) => (
          <View key={specialty.name} className="flex-row items-center gap-3">
            <Stethoscope size={18} color={theme.primary} />
            <Text className="flex-1" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold, fontSize: 14 }}>
              {specialtyLabel(specialty.name)}
            </Text>
            {!!specialty.rqe && (
              <Text style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 12 }}>
                {t("header.rqe", { number: specialty.rqe })}
              </Text>
            )}
          </View>
        ))}
      </View>
    </DoctorProfileSection>
  );
};
