export const formatCurrency = (amount: number, currency = "BRL") => {
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(amount);
  } catch {
    // Intl sem suporte à moeda (alguns Android antigos): mostra o valor cru
    return `${currency} ${amount.toFixed(2)}`;
  }
};
