export const isValidCPF = (cpf: string): boolean => {
  const cleaned = cpf.replaceAll(/\D/g, "");

  if (cleaned.length !== 11) return false;

  if (/^(\d)\1+$/.test(cleaned)) return false;

  const calcCheckDigit = (base: string, factor: number) => {
    let total = 0;

    for (const element of base) {
      total += Number.parseInt(element) * factor--;
    }

    const remainder = total % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const digit1 = calcCheckDigit(cleaned.slice(0, 9), 10);
  const digit2 = calcCheckDigit(cleaned.slice(0, 10), 11);

  return (
    digit1 === Number.parseInt(cleaned[9]) &&
    digit2 === Number.parseInt(cleaned[10])
  );
};
