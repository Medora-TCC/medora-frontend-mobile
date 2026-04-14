import { getLocales } from "expo-localization";

export const fallbackLanguage = "pt";

export const supportedLanguages = ["en", "pt", "es"];

const normalizeLanguage = (locale: string) => locale.split("-")[0];

export const getDeviceLanguage = (): string => {
  const locales = getLocales();

  const primaryLocale = locales[0];

  const deviceLocale =
    primaryLocale?.languageCode ?? primaryLocale?.languageTag ?? fallbackLanguage;

  const normalized = normalizeLanguage(deviceLocale);

  if (supportedLanguages.includes(normalized)) {
    return normalized;
  }

  return fallbackLanguage;
};