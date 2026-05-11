export type Doctor = {
    id: string;
    name: string;
    specialty: string;
    yearsOfExperience: number;
    location: string;
    image: string;
    isFavorite: boolean;
    totalConsultations?: number;
    presentialConsultation: boolean;
    teleconsultation: boolean;
    latitude: number;
    longitude: number;
    distance?: number;
};

export type DoctorFilters = {
    specialty?: string;
    search?: string;
    presentialConsultation?: boolean;
    teleconsultation?: boolean;
    sortBy?: "distance" | "name";
    sortOrder?: "asc" | "desc";
};
