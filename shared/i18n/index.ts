import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { fallbackLanguage } from "./config";

import ptAppointments from "./locales/pt/appointments.json";
import ptAuth from "./locales/pt/auth.json";
import ptCommon from "./locales/pt/common.json";
import ptDoctor from "./locales/pt/doctor.json";
import ptOnboarding from "./locales/pt/onboarding.json";
import ptPrivacy from "./locales/pt/privacyPolicy.json";
import ptProfile from "./locales/pt/profile.json";
import ptSpecialties from "./locales/pt/specialties.json";
import ptTeleconsultation from "./locales/pt/teleconsultation.json";
import ptTerms from "./locales/pt/terms.json";

import enAppointments from "./locales/en/appointments.json";
import enAuth from "./locales/en/auth.json";
import enCommon from "./locales/en/common.json";
import enDoctor from "./locales/en/doctor.json";
import enOnboarding from "./locales/en/onboarding.json";
import enPrivacy from "./locales/en/privacyPolicy.json";
import enProfile from "./locales/en/profile.json";
import enSpecialties from "./locales/en/specialties.json";
import enTeleconsultation from "./locales/en/teleconsultation.json";
import enTerms from "./locales/en/terms.json";

import esAppointments from "./locales/es/appointments.json";
import esAuth from "./locales/es/auth.json";
import esCommon from "./locales/es/common.json";
import esDoctor from "./locales/es/doctor.json";
import esOnboarding from "./locales/es/onboarding.json";
import esPrivacy from "./locales/es/privacyPolicy.json";
import esProfile from "./locales/es/profile.json";
import esSpecialties from "./locales/es/specialties.json";
import esTeleconsultation from "./locales/es/teleconsultation.json";
import esTerms from "./locales/es/terms.json";

const createResources = (lang: any) => ({
  common: lang.common,
  doctor: lang.doctor,
  auth: lang.auth,
  terms: lang.terms,
  privacyPolicy: lang.privacyPolicy,
  appointments: lang.appointments,
  teleconsultation: lang.teleconsultation,
  profile: lang.profile,
  specialties: lang.specialties,
  onboarding: lang.onboarding,
});

const resources = {
  pt: createResources({
    common: ptCommon,
    doctor: ptDoctor,
    auth: ptAuth,
    terms: ptTerms,
    privacyPolicy: ptPrivacy,
    appointments: ptAppointments,
    teleconsultation: ptTeleconsultation,
    profile: ptProfile,
    specialties: ptSpecialties,
    onboarding: ptOnboarding,
  }),
  en: createResources({
    common: enCommon,
    doctor: enDoctor,
    auth: enAuth,
    terms: enTerms,
    privacyPolicy: enPrivacy,
    appointments: enAppointments,
    teleconsultation: enTeleconsultation,
    profile: enProfile,
    specialties: enSpecialties,
    onboarding: enOnboarding,
  }),
  es: createResources({
    common: esCommon,
    doctor: esDoctor,
    auth: esAuth,
    terms: esTerms,
    privacyPolicy: esPrivacy,
    appointments: esAppointments,
    teleconsultation: esTeleconsultation,
    profile: esProfile,
    specialties: esSpecialties,
    onboarding: esOnboarding,
  }),
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    // sempre começa em português; o paciente troca nas Configurações
    lng: fallbackLanguage,
    fallbackLng: fallbackLanguage,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
