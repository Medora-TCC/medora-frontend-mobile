import { listDoctors } from "@/features/doctor/api/doctors";
import { useSpecialties } from "@/features/doctor/hooks/useSpecialties";
import { router } from "expo-router";
import { createElement, useEffect, useMemo, useState } from "react";
import { SpecialtyItem } from "../types/SpecialtyItem";
import { specialtyIcon } from "../utils/specialtyIcon";

export const useHomeSpecialties = () => {
    // se a API falhar, vem [] e a seção fica vazia (mesmo comportamento dos chips da busca)
    const data = useSpecialties();
    const [inUse, setInUse] = useState<Set<string> | null>(null);

    // Mesma regra dos chips da busca: só aparece especialidade que tem algum médico,
    // senão o card abre uma lista vazia. Sem localização aqui para não pedir permissão no início.
    useEffect(() => {
        let active = true;

        listDoctors()
            .then((doctors) => {
                if (active) setInUse(new Set(doctors.flatMap((doctor) => doctor.specialties)));
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, []);

    const specialties = useMemo<SpecialtyItem[]>(
        () =>
            data
                .filter(({ name }) => !inUse || inUse.has(name))
                .map(({ id, name }) => ({
                    key: String(id),
                    title: name,
                    icon: (color: string) => createElement(specialtyIcon(name), { size: 20, color }),
                    onPress: () => router.push({ pathname: "/(doctor)/find", params: { specialty: name } }),
                })),
        [data, inUse],
    );

    return { specialties };
};
