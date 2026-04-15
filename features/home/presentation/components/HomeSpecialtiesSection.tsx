import { useHomeSpecialties } from "../../hooks/useHomeSpecialties";
import { SpecialtyCardGrid } from "./SpecialtyCardGrid";

export const HomeSpecialtiesSection = () => {
    const { specialties } = useHomeSpecialties();

    return <SpecialtyCardGrid items={specialties} />;
};
