import { listDoctors } from "@/features/doctor/api/doctors";
import { useSpecialties } from "@/features/doctor/hooks/useSpecialties";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { router } from "expo-router";
import { createElement, useEffect, useMemo, useState } from "react";
import { SpecialtyItem } from "../types/SpecialtyItem";
import { specialtyIcon } from "../utils/specialtyIcon";

// refreshCount: muda quando o início é puxado para atualizar, e a contagem de médicos é refeita
export const useHomeSpecialties = (refreshCount = 0) => {
    // se a API falhar, vem [] e a seção fica vazia (mesmo comportamento dos chips da busca)
    const data = useSpecialties();
    const specialtyLabel = useSpecialtyLabel();
    const [doctorCount, setDoctorCount] = useState<Map<string, number> | null>(null);

    // Mesma regra dos chips da busca: só aparece especialidade que tem algum médico,
    // senão o card abre uma lista vazia. Sem localização aqui para não pedir permissão no início.
    useEffect(() => {
        let active = true;

        listDoctors()
            .then((doctors) => {
                if (!active) return;

                const counts = new Map<string, number>();
                doctors
                    .flatMap((doctor) => doctor.specialties)
                    .forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
                setDoctorCount(counts);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, [refreshCount]);

    const specialties = useMemo<SpecialtyItem[]>(
        () =>
            data
                .filter(({ name }) => !doctorCount || doctorCount.has(name))
                // A API devolve em ordem alfabética; a home mostra primeiro as que têm mais médicos
                .sort((a, b) => (doctorCount?.get(b.name) ?? 0) - (doctorCount?.get(a.name) ?? 0))
                .map(({ id, name }) => ({
                    key: String(id),
                    title: specialtyLabel(name),
                    icon: (color: string) => createElement(specialtyIcon(name), { size: 20, color }),
                    onPress: () => router.navigate({ pathname: "/(tabs)/find", params: { specialty: name } }),
                })),
        [data, doctorCount, specialtyLabel],
    );

    return { specialties };
};
