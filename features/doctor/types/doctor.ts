export type Doctor = {
    id: string;
    name: string;
    // especialidades formatadas para exibição; `specialty` junta todas em um texto só
    specialties: string[];
    specialty: string;
    // "Cidade - UF" na listagem, endereço completo no detalhe
    location: string;
    // ainda não existem no backend: ficam vazios até haver onde salvar
    image?: string;
    yearsOfExperience?: number;
    isFavorite: boolean;
    totalConsultations?: number;
    presentialConsultation: boolean;
    teleconsultation: boolean;
    // em km, só quando a busca foi feita com a localização do usuário
    distance?: number;
    // nula enquanto o médico não tiver avaliações
    ratingAverage: number | null;
    ratingCount: number;
};

export type DoctorFilters = {
    specialty?: string;
    search?: string;
    presentialConsultation?: boolean;
    teleconsultation?: boolean;
    sortBy?: "distance" | "name";
    sortOrder?: "asc" | "desc";
};
