const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// dias de calendário entre a verificação e hoje, no fuso do aparelho
export const daysSince = (isoDate: string, now = new Date()) =>
  Math.max(0, Math.round((startOfDay(now) - startOfDay(new Date(isoDate))) / MS_PER_DAY));

// "02/11/2026" em pt; respeita o idioma do app nos demais
export const formatVerificationDate = (isoDate: string, language: string) =>
  new Date(isoDate).toLocaleDateString(language, { day: "2-digit", month: "2-digit", year: "numeric" });
