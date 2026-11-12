// sempre com uma casa decimal, no formato do idioma do app ("4,5" em português, "4.5" em inglês)
export const formatRating = (average: number, locale = "pt-BR") =>
  average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
