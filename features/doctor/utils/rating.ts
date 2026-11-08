// "4,5" no padrão brasileiro, sempre com uma casa decimal
export const formatRating = (average: number) =>
  average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
