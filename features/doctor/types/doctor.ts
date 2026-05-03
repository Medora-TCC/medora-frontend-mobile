export type Doctor = {
    id: string;
    name: string;
    specialty: string;
    yearsOfExperience: number;
    rating: number;
    reviewCount: number;
    location: string;
    image: string;
    isFavorite: boolean;
};

export type DoctorFilters = {
    specialty?: string;
    search?: string;
};
