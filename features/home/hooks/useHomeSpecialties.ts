import { HOME_SPECIALTIES_MOCK } from "../data/homeSpecialties.mock";

export const useHomeSpecialties = () => {
    // TODO: trocar mock por chamada de API e estados de loading/error.
    return {
        specialties: HOME_SPECIALTIES_MOCK,
    };
};
