import { useTranslation } from "react-i18next";
import { countMonths, formatMonthYear } from "../utils/careerPeriod";

// "jan 2020 – o momento · 4 anos 2 meses", no idioma do app
export const useCareerPeriod = () => {
  const { t, i18n } = useTranslation("doctor");

  const duration = (start: string, end?: string) => {
    const total = countMonths(start, end);
    const years = Math.floor(total / 12);
    const months = total % 12;

    return [
      years > 0 && t(years === 1 ? "period.year" : "period.years", { count: years }),
      months > 0 && t(months === 1 ? "period.month" : "period.months", { count: months }),
    ]
      .filter(Boolean)
      .join(" ");
  };

  return (start: string, end?: string, withDuration = false) => {
    const range = `${formatMonthYear(start, i18n.language)} – ${end ? formatMonthYear(end, i18n.language) : t("period.present")}`;
    return withDuration ? `${range} · ${duration(start, end)}` : range;
  };
};
