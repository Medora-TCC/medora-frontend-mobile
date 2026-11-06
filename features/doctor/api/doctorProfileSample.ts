import type { GetDoctorDetailOutput } from "./doctors";

// currículo de exemplo, no mesmo formato combinado com o backend; só é usado com
// EXPO_PUBLIC_DOCTOR_PROFILE_SAMPLE=true, para ver a tela completa antes do endpoint ficar pronto
export const DOCTOR_PROFILE_SAMPLE: Required<
  Pick<GetDoctorDetailOutput, "crm" | "bio" | "languages" | "rating" | "educations" | "experiences">
> = {
  crm: { councilType: "CRM", number: "123456", state: "SP" },
  bio: "Médica com foco em cuidado contínuo e medicina preventiva. Atende adultos com doenças crônicas, como hipertensão e diabetes, e acredita em consultas sem pressa, com plano de cuidado explicado passo a passo. Atua também com teleconsulta para acompanhamento de pacientes de outras cidades.",
  languages: ["pt", "en", "es"],
  rating: { average: 4.8, total: 127 },
  educations: [
    {
      type: "Masters",
      course: "Mestrado em Ciências da Saúde",
      institution: "Universidade Federal de São Paulo",
      startDate: "2021-03",
      endDate: null,
      disclaimer: null,
    },
    {
      type: "MedicalResidency",
      course: "Residência em Clínica Médica",
      institution: "Hospital das Clínicas",
      startDate: "2017-02",
      endDate: "2019-01",
      disclaimer: null,
    },
    {
      type: "LatoSensu",
      course: "Pós-graduação em Nutrologia",
      institution: "Faculdade de Medicina do ABC",
      startDate: "2019-08",
      endDate: "2020-12",
      disclaimer: "NÃO ESPECIALISTA",
    },
    {
      type: "Graduation",
      course: "Medicina",
      institution: "Universidade Estadual de Campinas",
      startDate: "2011-02",
      endDate: "2016-12",
      disclaimer: null,
    },
  ],
  experiences: [
    {
      position: "Médica clínica",
      organization: "Clínica Vida Plena",
      location: "Campinas - SP",
      startDate: "2020-01",
      endDate: null,
      description: "Atendimento ambulatorial de adultos e acompanhamento de doenças crônicas.",
    },
    {
      position: "Plantonista",
      organization: "Hospital Municipal",
      location: "Campinas - SP",
      startDate: "2019-02",
      endDate: "2021-06",
      description: null,
    },
  ],
};
