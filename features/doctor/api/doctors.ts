import { BASE_URL, request } from "@/shared/api/http";
import {
  Doctor,
  DoctorEducation,
  DoctorExperience,
  DoctorProfile,
  EducationType,
  VerificationBadge,
} from "../types/doctor";
import { DOCTOR_PROFILE_SAMPLE } from "./doctorProfileSample";

// sem a versão da foto (a lista de consultas não manda), o endereço muda a cada vez que o app abre:
// pula o cache da imagem no celular sem baixar a foto de novo a cada tela
const APP_SESSION = Date.now();

/**
 * Endereço da foto do médico (pública no app: ele escolheu enviar sabendo disso).
 * O ?v= muda quando ele troca a foto: a API deixa a imagem 5 min em cache e o endereço novo pula esse cache.
 * Sem foto a API responde 404 e o Avatar mostra as iniciais.
 */
export const doctorPhotoUrl = (doctorId: string, photoVersion?: number | null) =>
  `${BASE_URL}/api/v1/Doctor/${doctorId}/photo?v=${photoVersion ?? `s${APP_SESSION}`}`;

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
  teleconsultationPrice: number | null;
  // média de 1 a 5 com uma casa decimal; nula se o médico ainda não foi avaliado
  ratingAverage: number | null;
  ratingCount: number;
  hasPhoto?: boolean;
  // muda quando o médico troca a foto; vai no endereço da foto para não mostrar a antiga do cache
  photoVersion?: number | null;
  verificationDate: string | null;
  verificationBadge: VerificationBadge | null;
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

interface SpecialtyOutput {
  name: string;
  rqe?: string | null;
  priority?: number | null;
}

interface EducationOutput {
  id?: number;
  type: EducationType;
  course: string;
  institution: string;
  startDate: string;
  endDate?: string | null;
  disclaimer?: string | null;
}

interface ExperienceOutput {
  id?: number;
  position: string;
  organization: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

// crm, especialidades com RQE, avaliação e currículo vêm da página pública e são juntados aqui
export interface GetDoctorDetailOutput {
  id: string;
  name: string;
  specialties: (string | SpecialtyOutput)[];
  address: DoctorAddressOutput | null;
  inPerson: boolean;
  online: boolean;
  totalConsultations: number;
  teleconsultationPrice: number | null;
  crm?: { councilType: string; number: string; state: string } | null;
  bio?: string | null;
  languages?: string[] | null;
  rating?: { average: number; total: number } | null;
  educations?: EducationOutput[] | null;
  experiences?: ExperienceOutput[] | null;
  // média de 1 a 5 com uma casa decimal; nula se o médico ainda não foi avaliado
  ratingAverage: number | null;
  ratingCount: number;
  hasPhoto?: boolean;
  photoVersion?: number | null;
  verificationDate: string | null;
  verificationBadge: VerificationBadge | null;
}

export interface Specialty {
  id: number;
  // nome como está no banco ("CLÍNICA MÉDICA"); a tela traduz com useSpecialtyLabel
  name: string;
}

// Especialidades ficam com o nome do banco nos dados (filtro, sugestões e rota usam esse nome);
// a tradução sai na hora de mostrar (features/doctor/utils/specialtyLabel.ts), para acompanhar a troca de idioma
const formatSpecialty = (name: string) => name.trim();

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
    teleconsultationPrice: number | null;
    ratingAverage: number | null;
    ratingCount: number;
    hasPhoto?: boolean;
    photoVersion?: number | null;
    verificationDate: string | null;
    verificationBadge: VerificationBadge | null;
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
    image: item.hasPhoto ? doctorPhotoUrl(item.id, item.photoVersion) : undefined,
    isFavorite: false,
    presentialConsultation: item.inPerson,
    teleconsultation: item.online,
    teleconsultationPrice: item.teleconsultationPrice ?? undefined,
    ratingAverage: item.ratingAverage,
    ratingCount: item.ratingCount,
    verificationBadge: item.verificationBadge,
    verificationDate: item.verificationDate,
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

const toSpecialties = (items: (string | SpecialtyOutput)[]) =>
  items
    .map((item, index) => (typeof item === "string" ? { name: item, priority: index } : item))
    .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
    .map((item) => ({ name: formatSpecialty(item.name), rqe: item.rqe || undefined }));

const toEducation = (item: EducationOutput): DoctorEducation => ({
  ...item,
  endDate: item.endDate ?? undefined,
  disclaimer: item.disclaimer ?? undefined,
});

const toExperience = (item: ExperienceOutput): DoctorExperience => ({
  ...item,
  location: item.location ?? undefined,
  endDate: item.endDate ?? undefined,
  description: item.description ?? undefined,
});

// a nota vem da página pública; se ela falhar, usa a média e o total que o detalhe já manda
const toRating = (output: GetDoctorDetailOutput): DoctorProfile["rating"] => {
  if (output.rating && output.rating.total > 0) return output.rating;
  if (output.ratingAverage != null && output.ratingCount > 0) {
    return { average: output.ratingAverage, total: output.ratingCount };
  }
  return undefined;
};

const toProfile = (output: GetDoctorDetailOutput): DoctorProfile => ({
  crm: output.crm ?? undefined,
  specialties: toSpecialties(output.specialties),
  bio: output.bio ?? undefined,
  languages: output.languages ?? [],
  rating: toRating(output),
  educations: (output.educations ?? []).map(toEducation),
  experiences: (output.experiences ?? []).map(toExperience),
});

// DoctorPublicPageResponse do backend (GET api/v1/Doctor/{id}/public-page)
interface PublicPageOutput {
  registrations: { councilType: string; councilNumber: string; councilState: string }[];
  specialties: { name: string; rqe: string | null; priority: number }[];
  bio: string | null;
  languages: string[];
  rating: { total: number; average: number | null };
  educations: EducationOutput[];
  experiences: ExperienceOutput[];
}

// Currículo, registro no conselho, RQE e avaliação vêm da página pública do médico.
// Se ela falhar, o perfil abre só com o básico do detalhe.
async function getPublicPage(doctorId: string): Promise<Partial<GetDoctorDetailOutput>> {
  try {
    const page = await request<PublicPageOutput>(`/api/v1/Doctor/${doctorId}/public-page`);
    const crm = page.registrations.find((r) => r.councilType === "CRM") ?? page.registrations[0];

    return {
      crm: crm ? { councilType: crm.councilType, number: crm.councilNumber, state: crm.councilState } : null,
      specialties: page.specialties.length > 0 ? page.specialties : undefined,
      bio: page.bio,
      languages: page.languages,
      rating: page.rating.average == null ? null : { average: page.rating.average, total: page.rating.total },
      educations: page.educations,
      experiences: page.experiences,
    };
  } catch {
    return {};
  }
}

// EXPO_PUBLIC_DOCTOR_PROFILE_SAMPLE=true preenche o currículo com um exemplo enquanto o backend não manda
const useProfileSample = process.env.EXPO_PUBLIC_DOCTOR_PROFILE_SAMPLE === "true";

export async function getDoctorDetail(doctorId: string): Promise<Doctor> {
  const [detail, publicPage] = await Promise.all([
    request<GetDoctorDetailOutput>(`/api/v1/Doctor/${doctorId}`),
    getPublicPage(doctorId),
  ]);
  const output: GetDoctorDetailOutput = { ...detail, ...publicPage, specialties: publicPage.specialties ?? detail.specialties };
  const merged = useProfileSample && !output.bio ? { ...output, ...pickSample(output) } : output;
  const names = merged.specialties.map((item) => (typeof item === "string" ? item : item.name));

  return {
    ...toDoctor({ ...merged, specialties: names }, merged.address ? formatAddress(merged.address) : ""),
    city: merged.address ? joinLocation(merged.address.city, merged.address.state) : undefined,
    totalConsultations: merged.totalConsultations,
    profile: toProfile(merged),
  };
}

// do exemplo só vem o que o backend ainda não manda; nome, endereço e preço continuam os reais
const pickSample = (output: GetDoctorDetailOutput): Partial<GetDoctorDetailOutput> => ({
  crm: output.crm ?? DOCTOR_PROFILE_SAMPLE.crm,
  // RQE de exemplo na especialidade principal
  specialties: output.specialties.map((item, index) =>
    typeof item === "string" ? { name: item, priority: index, rqe: index === 0 ? "78910" : null } : item,
  ),
  bio: DOCTOR_PROFILE_SAMPLE.bio,
  languages: output.languages ?? DOCTOR_PROFILE_SAMPLE.languages,
  rating: output.rating ?? DOCTOR_PROFILE_SAMPLE.rating,
  educations: output.educations ?? DOCTOR_PROFILE_SAMPLE.educations,
  experiences: output.experiences ?? DOCTOR_PROFILE_SAMPLE.experiences,
});

export async function listSpecialties(): Promise<Specialty[]> {
  const items = await request<{ id: number; name: string }[]>("/api/v1/Specialty");

  return items.map((item) => ({ id: item.id, name: formatSpecialty(item.name) }));
}
