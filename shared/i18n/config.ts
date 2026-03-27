import * as RNLocalize from "react-native-localize";

export const fallbackLanguage = "pt";

export const supportedLanguages = ["en", "pt", "es"];

const normalizeLanguage = (locale: string) => locale.split("-")[0];

export const getDeviceLanguage = (): string => {
  const locales = RNLocalize.getLocales();

  const deviceLocale = locales[0]?.languageTag ?? fallbackLanguage;

  const normalized = normalizeLanguage(deviceLocale);

  if (supportedLanguages.includes(normalized)) {
    return normalized;
  }

  return fallbackLanguage;
};