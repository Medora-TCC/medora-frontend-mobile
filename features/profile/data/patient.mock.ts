import { Patient } from "../types/patient";

export const PATIENT_MOCK: Patient = {
  id: "patient-1",
  name: "Úrsula Iguarán",
  email: "ursula.iguaran@macondo.co",
  memberSince: "Jan/2025",
  cpf: "123.456.789-00",
  birthDate: "15/03/1992",
  phone: "(41) 99876-5432",
  insurance: "Buendía Saúde",
  address: {
    street: "Calle de los Almendros, 1",
    neighborhood: "Macondo",
    city: "Aracataca",
    state: "MG",
  },
};
