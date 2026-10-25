import { useAuth } from "@/features/auth/hooks/useAuth";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useState } from "react";
import { getMyProfile, updateMyProfile } from "../api/profile";
import { Patient, PatientProfileChanges } from "../types/patient";

export type PatientStatus = "idle" | "loading" | "ready" | "error";

type PatientContextValue = {
  // null enquanto carrega, sem sessão ou se o perfil não veio
  patient: Patient | null;
  status: PatientStatus;
  reload: () => Promise<void>;
  updatePatient: (changes: PatientProfileChanges) => Promise<void>;
  setPhoto: (uri: string | undefined) => void;
  resetPatient: () => void;
};

const PatientContext = createContext<PatientContextValue | null>(null);

export const PatientProvider = ({ children }: PropsWithChildren) => {
  const { isAuthenticated } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [status, setStatus] = useState<PatientStatus>("idle");

  const reload = useCallback(async () => {
    setStatus("loading");

    try {
      const profile = await getMyProfile();
      // a foto ainda não vai para o servidor: preserva a que o paciente escolheu no aparelho
      setPatient((prev) => ({ ...profile, avatarUri: prev?.avatarUri }));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  const resetPatient = useCallback(() => {
    setPatient(null);
    setStatus("idle");
  }, []);

  // carrega ao entrar e limpa ao sair, para um paciente nunca ver os dados do anterior
  useEffect(() => {
    if (isAuthenticated) reload();
    else resetPatient();
  }, [isAuthenticated, reload, resetPatient]);

  const updatePatient = useCallback(async (changes: PatientProfileChanges) => {
    await updateMyProfile(changes);
    setPatient((prev) => (prev ? { ...prev, ...changes } : prev));
  }, []);

  const setPhoto = useCallback((uri: string | undefined) => {
    setPatient((prev) => (prev ? { ...prev, avatarUri: uri } : prev));
  }, []);

  return (
    <PatientContext.Provider value={{ patient, status, reload, updatePatient, setPhoto, resetPatient }}>
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error("usePatient must be used within PatientProvider");
  return ctx;
};
