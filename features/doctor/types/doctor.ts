export type RatingDistribution = {
    five: number;   // count of 5-star ratings
    four: number;   // count of 4-star ratings
    three: number;  // count of 3-star ratings
    two: number;    // count of 2-star ratings
    one: number;    // count of 1-star ratings
};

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
    totalConsultations?: number;
    ratingDistribution?: RatingDistribution;
};

export type DoctorFilters = {
    specialty?: string;
    search?: string;
};
