import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { fallbackLanguage, getDeviceLanguage } from "./config";

import ptAuth from "./locales/pt/auth.json";
import ptCommon from "./locales/pt/common.json";
import ptPrivacy from "./locales/pt/privacyPolicy.json";
import ptTerms from "./locales/pt/terms.json";

import enAuth from "./locales/en/auth.json";
import enCommon from "./locales/en/common.json";
import enPrivacy from "./locales/en/privacyPolicy.json";
import enTerms from "./locales/en/terms.json";

import esAuth from "./locales/es/auth.json";
import esCommon from "./locales/es/common.json";
import esPrivacy from "./locales/es/privacyPolicy.json";
import esTerms from "./locales/es/terms.json";

const createResources = (lang: any) => ({
  common: lang.common,
  auth: lang.auth,
  terms: lang.terms,
  privacyPolicy: lang.privacyPolicy,
});

const resources = {
  pt: createResources({
    common: ptCommon,
    auth: ptAuth,
    terms: ptTerms,
    privacyPolicy: ptPrivacy,
  }),
  en: createResources({
    common: enCommon,
    auth: enAuth,
    terms: enTerms,
    privacyPolicy: enPrivacy,
  }),
  es: createResources({
    common: esCommon,
    auth: esAuth,
    terms: esTerms,
    privacyPolicy: esPrivacy,
  }),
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