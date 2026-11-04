import { router } from "expo-router";
import { useHomeSpecialties } from "../../hooks/useHomeSpecialties";
import { SpecialtyCardGrid } from "./SpecialtyCardGrid";

export const HomeSpecialtiesSection = () => {
    const { specialties } = useHomeSpecialties();

    // O "+" abre a busca sem filtro, onde aparecem todas as especialidades
    return <SpecialtyCardGrid items={specialties} onSeeAll={() => router.navigate({ pathname: "/(tabs)/find", params: { specialty: "" } })} />;
};
