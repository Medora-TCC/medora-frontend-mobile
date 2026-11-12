import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import FileBadge from "lucide-react-native/icons/file-badge";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { DoctorProfile } from "../types/doctor";
import { DoctorProfileSection } from "./DoctorProfileSection";

// registros que o paciente pode conferir no conselho: CRM e os RQE de cada especialidade
export const DoctorDocumentsSection = ({ profile }: { profile?: DoctorProfile }) => {
  const theme = useTheme();
  const { t } = useTranslation("doctor");
  const specialtyLabel = useSpecialtyLabel();

  const crm = profile?.crm;
  const rows = [
    ...(crm ? [{ label: `${crm.councilType}-${crm.state}`, value: crm.number }] : []),
    ...(profile?.specialties ?? [])
      .filter((s) => s.rqe)
      .map((s) => ({ label: t("documents.rqe", { specialty: specialtyLabel(s.name) }), value: s.rqe! })),
  ];

  if (rows.length === 0) return null;

  return (
    <DoctorProfileSection title={t("sections.documents")}>
      <View className="rounded-xl border" style={{ backgroundColor: theme.surfaceRaised, borderColor: theme.border }}>
        {rows.map((row, index) => (
          <View
            key={row.label}
            className="flex-row items-center gap-3 px-3 py-2.5"
            style={index < rows.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
          >
            <FileBadge size={18} color={theme.primary} />
            <Text className="flex-1" style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 13 }}>
              {row.label}
            </Text>
            <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>{row.value}</Text>
          </View>
        ))}
      </View>
    </DoctorProfileSection>
  );
};
