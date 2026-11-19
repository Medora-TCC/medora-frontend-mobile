import { AppointmentStatus, MyAppointment } from "@/features/appointment/types/myAppointment";
import { listDoctors } from "@/features/doctor/api/doctors";
import { Doctor } from "@/features/doctor/types/doctor";
import { getUserLocation } from "@/features/doctor/utils/userLocation";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const MAX_DOCTORS = 5;

// O início é reaberto a cada navegação: quem recusou a localização não pode ser perguntado toda vez
let locationAsked = false;

const loadLocation = async () => {
    if (locationAsked) {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== Location.PermissionStatus.GRANTED) return undefined;
    }

    locationAsked = true;
    return (await getUserLocation()).location;
};

export const useHomeDoctors = (appointments: MyAppointment[]) => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const active = useRef(true);

    // busca de novo a lista; se falhar, mantém a que já está na tela
    const refresh = useCallback(async () => {
        try {
            const result = await listDoctors(await loadLocation());
            if (active.current) setDoctors(result);
        } catch {
            // sem internet: segue com o que havia
        }
    }, []);

    useEffect(() => {
        active.current = true;
        loadLocation()
            .then(listDoctors)
            .then((result) => {
                if (active.current) setDoctors(result);
            })
            .catch(() => {});

        return () => {
            active.current = false;
        };
    }, []);

    // só quem está a uma distância conhecida; sem localização a seção não aparece
    const nearby = useMemo(
        () =>
            doctors
                .filter((doctor) => doctor.distance !== undefined)
                .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
                .slice(0, MAX_DOCTORS),
        [doctors],
    );

    // médicos das consultas concluídas, do mais recente para o mais antigo, sem repetir
    const recent = useMemo(() => {
        const ids = appointments
            .filter((appointment) => appointment.status === AppointmentStatus.Completed)
            .sort((a, b) => Date.parse(b.startDateTime ?? "") - Date.parse(a.startDateTime ?? ""))
            .map((appointment) => appointment.doctorId);

        return [...new Set(ids)]
            .map((id) => doctors.find((doctor) => doctor.id === id))
            .filter((doctor): doctor is Doctor => doctor !== undefined)
            .slice(0, MAX_DOCTORS);
    }, [appointments, doctors]);

    return { nearby, recent, refresh };
};
