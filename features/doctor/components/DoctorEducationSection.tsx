import GraduationCap from "lucide-react-native/icons/graduation-cap";
import { useTranslation } from "react-i18next";
import { useCareerPeriod } from "../hooks/useCareerPeriod";
import { DoctorEducation } from "../types/doctor";
import { CareerTimeline } from "./CareerTimeline";
import { DoctorProfileSection } from "./DoctorProfileSection";

export const DoctorEducationSection = ({ educations }: { educations: DoctorEducation[] }) => {
  const { t } = useTranslation("doctor");
  const period = useCareerPeriod();

  if (educations.length === 0) return null;

  return (
    <DoctorProfileSection title={t("sections.education")}>
      <CareerTimeline
        icon={GraduationCap}
        items={educations.map((item, index) => ({
          key: `${item.institution}-${item.startDate}-${index}`,
          title: item.course,
          subtitle: item.institution,
          meta: `${t(`educationTypes.${item.type}`, { defaultValue: item.type })} · ${period(item.startDate, item.endDate)}`,
          badge: item.disclaimer,
        }))}
      />
    </DoctorProfileSection>
  );
};
