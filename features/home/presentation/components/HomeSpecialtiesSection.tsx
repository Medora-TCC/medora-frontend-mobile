import { router } from "expo-router";
import { useHomeSpecialties } from "../../hooks/useHomeSpecialties";
import { SpecialtyCardGrid } from "./SpecialtyCardGrid";

type Props = {
    // muda a cada puxar para atualizar do início
    refreshCount?: number;
};

export const HomeSpecialtiesSection = ({ refreshCount = 0 }: Props) => {
    const { specialties } = useHomeSpecialties(refreshCount);

    // O "+" abre a busca sem filtro, onde aparecem todas as especialidades
    return <SpecialtyCardGrid items={specialties} onSeeAll={() => router.navigate({ pathname: "/(tabs)/find", params: { specialty: "" } })} />;
};
