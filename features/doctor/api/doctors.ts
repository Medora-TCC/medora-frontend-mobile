import { request } from "@/shared/api/http";
import { Doctor } from "../types/doctor";

export interface UserLocation {
  latitude: number;
  longitude: number;
}

interface DoctorListItemOutput {
  id: string;
  name: string;
  specialties: string[];
  city: string | null;
  state: string | null;
  inPerson: boolean;
  online: boolean;
  // em metros; nulo sem localização do usuário ou sem endereço do médico
  distanceMeters: number | null;
  // média de 1 a 5 com uma casa decimal; nula se o médico ainda não foi avaliado
  ratingAverage: number | null;
  ratingCount: number;
}

interface DoctorAddressOutput {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  complement: string | null;
}

interface GetDoctorDetailOutput {
  id: string;
  name: string;
  specialties: string[];
  address: DoctorAddressOutput | null;
  inPerson: boolean;
  online: boolean;
  totalConsultations: number;
  // média de 1 a 5 com uma casa decimal; nula se o médico ainda não foi avaliado
  ratingAverage: number | null;
  ratingCount: number;
}

export interface Specialty {
  id: number;
  name: string;
}

const LOWERCASE_WORDS = new Set(["de", "da", "do", "das", "dos", "e"]);

// O banco guarda as especialidades em maiúsculas ("CLÍNICA MÉDICA")
export const formatSpecialty = (name: string) =>
  name
    .toLocaleLowerCase("pt-BR")
    .split(" ")
    .map((word, index) =>
      index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1),
    )
    .join(" ");

const joinLocation = (city: string | null, state: string | null) => [city, state].filter(Boolean).join(" - ");

const formatAddress = (address: DoctorAddressOutput) =>
  [
    `${address.street}, ${address.number}`,
    address.complement,
    address.neighborhood,
    joinLocation(address.city, address.state),
  ]
    .filter(Boolean)
    .join(", ");

const toDoctor = (
  item: {
    id: string;
    name: string;
    specialties: string[];
    inPerson: boolean;
    online: boolean;
    ratingAverage: number | null;
    ratingCount: number;
  },
  location: string,
): Doctor => {
  const specialties = item.specialties.map(formatSpecialty);

  return {
    id: item.id,
    name: item.name,
    specialties,
    specialty: specialties.join(", "),
    location,
    isFavorite: false,
    presentialConsultation: item.inPerson,
    teleconsultation: item.online,
    ratingAverage: item.ratingAverage,
    ratingCount: item.ratingCount,
  };
};

export async function listDoctors(userLocation?: UserLocation): Promise<Doctor[]> {
  const items = await request<DoctorListItemOutput[]>("/api/v1/Doctor", {
    query: {
      latitude: userLocation?.latitude,
      longitude: userLocation?.longitude,
    },
  });

  return items.map((item) => ({
    ...toDoctor(item, joinLocation(item.city, item.state)),
    distance: item.distanceMeters == null ? undefined : Math.round(item.distanceMeters / 100) / 10,
  }));
}

export async function getDoctorDetail(doctorId: string): Promise<Doctor> {
  const output = await request<GetDoctorDetailOutput>(`/api/v1/Doctor/${doctorId}`);

  return {
    ...toDoctor(output, output.address ? formatAddress(output.address) : ""),
    totalConsultations: output.totalConsultations,
  };
}

export async function listSpecialties(): Promise<Specialty[]> {
  const items = await request<Specialty[]>("/api/v1/Specialty");

  return items.map((item) => ({ ...item, name: formatSpecialty(item.name) }));
}
