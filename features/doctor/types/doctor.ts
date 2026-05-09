export type Doctor = {
    id: string;
    name: string;
    specialty: string;
    yearsOfExperience: number;
    location: string;
    image: string;
    isFavorite: boolean;
    totalConsultations?: number;
};

export type DoctorFilters = {
    specialty?: string;
    search?: string;
};
