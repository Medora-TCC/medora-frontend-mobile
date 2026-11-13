import { useAuth } from "@/features/auth/hooks/useAuth";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useState } from "react";
import { deleteMyPhoto, myPhotoSource, PhotoSource, uploadMyPhoto } from "../api/photo";
import { getMyProfile, updateMyProfile } from "../api/profile";
import { Patient, PatientProfileChanges } from "../types/patient";

export type PatientStatus = "idle" | "loading" | "ready" | "error";

type PatientContextValue = {
  // null enquanto carrega, sem sessão ou se o perfil não veio
  patient: Patient | null;
  status: PatientStatus;
  reload: () => Promise<void>;
  updatePatient: (changes: PatientProfileChanges) => Promise<void>;
  // foto salva no servidor; vazio quando o paciente não tem
  photo: PhotoSource | undefined;
  // envia (uri) ou apaga (undefined) a foto; lança se o servidor recusar
  setPhoto: (uri: string | undefined) => Promise<void>;
  resetPatient: () => void;
};

const PatientContext = createContext<PatientContextValue | null>(null);

export const PatientProvider = ({ children }: PropsWithChildren) => {
  const { isAuthenticated } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [status, setStatus] = useState<PatientStatus>("idle");
  // muda a cada envio, para a imagem nova não vir do cache
  const [photoVersion, setPhotoVersion] = useState(() => Date.now());

  const reload = useCallback(async () => {
    setStatus("loading");

    try {
      const profile = await getMyProfile();
      setPatient(profile);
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

  const setPhoto = useCallback(async (uri: string | undefined) => {
    if (uri) await uploadMyPhoto(uri);
    else await deleteMyPhoto();

    setPhotoVersion(Date.now());
    setPatient((prev) => (prev ? { ...prev, hasPhoto: !!uri } : prev));
  }, []);

  const photo = patient?.hasPhoto ? myPhotoSource(photoVersion) : undefined;

  return (
    <PatientContext.Provider value={{ patient, status, reload, updatePatient, photo, setPhoto, resetPatient }}>
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error("usePatient must be used within PatientProvider");
  return ctx;
};
