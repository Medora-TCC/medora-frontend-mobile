export const isValidCardNumber = (value: string): boolean => {
  const digits = value.replaceAll(/\D/g, "");

  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number.parseInt(digits[i]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};

export const isValidExpiration = (value: string): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;

  const month = Number.parseInt(match[1]);
  const year = Number.parseInt(match[2]) + 2000;

  if (month < 1 || month > 12) return false;

  const now = new Date();
  const expiry = new Date(year, month, 0, 23, 59, 59);

  return expiry >= now;
};

export const isValidCVV = (value: string): boolean => {
  return /^\d{3,4}$/.test(value);
};
