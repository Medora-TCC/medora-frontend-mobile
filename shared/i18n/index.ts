import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import ptAuth from "./locales/pt/auth.json";
import ptCommon from "./locales/pt/common.json";

import enAuth from "./locales/en/auth.json";
import enCommon from "./locales/en/common.json";

import esAuth from "./locales/es/auth.json";
import esCommon from "./locales/es/common.json";

import { fallbackLanguage, getDeviceLanguage } from "./config";

const resources = {
  pt: {
    common: ptCommon,
    auth: ptAuth,
  },
  en: {
    common: enCommon,
    auth: enAuth,
  },
  es: {
    common: esCommon,
    auth: esAuth,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getDeviceLanguage(),
    fallbackLng: fallbackLanguage,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;