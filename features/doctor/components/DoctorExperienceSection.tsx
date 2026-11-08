import Briefcase from "lucide-react-native/icons/briefcase";
import { useTranslation } from "react-i18next";
import { useCareerPeriod } from "../hooks/useCareerPeriod";
import { DoctorExperience } from "../types/doctor";
import { CareerTimeline } from "./CareerTimeline";
import { DoctorProfileSection } from "./DoctorProfileSection";

export const DoctorExperienceSection = ({ experiences }: { experiences: DoctorExperience[] }) => {
  const { t } = useTranslation("doctor");
  const period = useCareerPeriod();

  if (experiences.length === 0) return null;

  return (
    <DoctorProfileSection title={t("sections.experience")}>
      <CareerTimeline
        icon={Briefcase}
        items={experiences.map((item, index) => ({
          key: `${item.organization}-${item.startDate}-${index}`,
          title: item.position,
          subtitle: item.organization,
          meta: period(item.startDate, item.endDate, true),
          location: item.location,
          description: item.description,
        }))}
      />
    </DoctorProfileSection>
  );
};
