import { SegmentedSelector } from "@/shared/components/SegmentedSelector";
import { useTranslation } from "react-i18next";
import { ConsultationType } from "../types/appointment";

type Props = {
  value: ConsultationType;
  onChange: (value: ConsultationType) => void;
};

export const ConsultationTypeSelector = ({ value, onChange }: Props) => {
  const { t } = useTranslation("appointments");

  return (
    <SegmentedSelector
      value={value}
      onChange={onChange}
      options={[
        { value: ConsultationType.IN_PERSON, label: t("appointment.consultation.inPerson") },
        { value: ConsultationType.TELEMEDICINE, label: t("appointment.consultation.telemedicine") },
      ]}
    />
  );
};