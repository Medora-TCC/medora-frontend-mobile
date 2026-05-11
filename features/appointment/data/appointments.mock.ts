import { ConsultationType } from "../types/appointment";
import { AppointmentStatus, MyAppointment } from "../types/myAppointment";

export const APPOINTMENTS_MOCK: MyAppointment[] = [
  {
    id: "a1",
    doctorId: "1",
    doctorName: "Dra. Hilda Hist",
    doctorSpecialty: "Cardiologia",
    date: "10/03/2026",
    time: "10:00",
    consultationType: ConsultationType.IN_PERSON,
    status: AppointmentStatus.SCHEDULED,
    location: "Água verde, Curitiba",
    reason: "Consulta de rotina",
  },
  {
    id: "a2",
    doctorId: "8",
    doctorName: "Dr. Roberto Bolaño",
    doctorSpecialty: "Pediatria",
    date: "12/03/2026",
    time: "14:00",
    consultationType: ConsultationType.TELEMEDICINE,
    status: AppointmentStatus.CONFIRMED,
    reason: "Acompanhamento",
  },
  {
    id: "a3",
    doctorId: "3",
    doctorName: "Dr. Coronel Aureliano Buendía",
    doctorSpecialty: "Neurocirurgia",
    date: "02/02/2026",
    time: "09:00",
    consultationType: ConsultationType.IN_PERSON,
    status: AppointmentStatus.COMPLETED,
    location: "Centro, São Paulo",
  },
  {
    id: "a4",
    doctorId: "4",
    doctorName: "Dra. Úrsula Iguarán",
    doctorSpecialty: "Dermatologia",
    date: "20/01/2026",
    time: "16:30",
    consultationType: ConsultationType.TELEMEDICINE,
    status: AppointmentStatus.CANCELLED_BY_PATIENT,
  },
];
