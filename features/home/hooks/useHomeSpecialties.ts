import { useSpecialties } from "@/features/doctor/hooks/useSpecialties";
import { router } from "expo-router";
import { createElement, useMemo } from "react";
import { SpecialtyItem } from "../types/SpecialtyItem";
import { specialtyIcon } from "../utils/specialtyIcon";

export const useHomeSpecialties = () => {
    // se a API falhar, vem [] e a seção fica vazia (mesmo comportamento dos chips da busca)
    const data = useSpecialties();

    const specialties = useMemo<SpecialtyItem[]>(
        () =>
            data.map(({ id, name }) => ({
                key: String(id),
                title: name,
                icon: (color: string) => createElement(specialtyIcon(name), { size: 20, color }),
                onPress: () => router.push({ pathname: "/(doctor)/find", params: { specialty: name } }),
            })),
        [data],
    );

    return { specialties };
};
