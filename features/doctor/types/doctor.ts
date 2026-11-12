// selo calculado pelo backend a partir da data da última verificação do CRM/RQE
export type VerificationBadge = "Verified" | "PendingReverification" | "Suspended";

export type Doctor = {
    id: string;
    name: string;
    // especialidades formatadas para exibição; `specialty` junta todas em um texto só
    specialties: string[];
    specialty: string;
    // "Cidade - UF" na listagem, endereço completo no detalhe
    location: string;
    // "Cidade - UF" do consultório, para o topo do perfil
    city?: string;
    // endereço da foto, quando o médico enviou uma
    image?: string;
    // ainda não existe no backend
    yearsOfExperience?: number;
    isFavorite: boolean;
    totalConsultations?: number;
    presentialConsultation: boolean;
    teleconsultation: boolean;
    // em km, só quando a busca foi feita com a localização do usuário
    distance?: number;
    // valor da teleconsulta, o mesmo que será cobrado; vazio para quem só atende presencial
    teleconsultationPrice?: number;
    // currículo do médico, só no detalhe; cada parte aparece quando o backend manda
    profile?: DoctorProfile;
    // nula enquanto o médico não tiver avaliações
    ratingAverage: number | null;
    ratingCount: number;
    // nulo só para médico nunca verificado, que nem aparece na busca
    verificationBadge: VerificationBadge | null;
    // ISO 8601 (UTC) da última verificação bem-sucedida
    verificationDate: string | null;
};

export type EducationType =
    | "Graduation"
    | "MedicalResidency"
    | "LatoSensu"
    | "Masters"
    | "Doctorate"
    | "Postdoctorate";

// datas no formato "YYYY-MM" (ou "YYYY-MM-DD"); sem fim = em andamento
export type DoctorEducation = {
    type: EducationType;
    course: string;
    institution: string;
    startDate: string;
    endDate?: string;
    // ex.: "NÃO ESPECIALISTA" em pós lato sensu
    disclaimer?: string;
};

export type DoctorExperience = {
    position: string;
    organization: string;
    location?: string;
    startDate: string;
    endDate?: string;
    description?: string;
};

export type DoctorProfile = {
    crm?: { councilType: string; number: string; state: string };
    // especialidades com RQE, na ordem de prioridade escolhida pelo médico
    specialties: { name: string; rqe?: string }[];
    bio?: string;
    // códigos ISO: "pt", "en", "es"
    languages: string[];
    rating?: { average: number; total: number };
    educations: DoctorEducation[];
    experiences: DoctorExperience[];
};

export type DoctorSortBy = "distance" | "name" | "price";

export type DoctorFilters = {
    specialty?: string;
    search?: string;
    presentialConsultation?: boolean;
    teleconsultation?: boolean;
    sortBy?: DoctorSortBy;
    sortOrder?: "asc" | "desc";
};
