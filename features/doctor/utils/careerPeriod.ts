// datas do currículo chegam como "YYYY-MM" (ou "YYYY-MM-DD"); só ano e mês importam
const toYearMonth = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return { year, month: month || 1 };
};

// "jan 2020" no idioma do app
export const formatMonthYear = (value: string, language: string) => {
  const { year, month } = toYearMonth(value);
  const name = new Date(year, month - 1, 1).toLocaleDateString(language, { month: "short" });
  return `${name.replace(".", "")} ${year}`;
};

// meses contando o mês de início e o de fim, como no LinkedIn; sem fim, conta até hoje
export const countMonths = (start: string, end?: string, now = new Date()) => {
  const from = toYearMonth(start);
  const to = end ? toYearMonth(end) : { year: now.getFullYear(), month: now.getMonth() + 1 };
  return Math.max(1, (to.year - from.year) * 12 + (to.month - from.month) + 1);
};

// anos completos desde a primeira experiência
export const yearsSince = (start: string, now = new Date()) => Math.floor(countMonths(start, undefined, now) / 12);
