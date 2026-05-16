import { createContext, PropsWithChildren, useCallback, useContext, useState } from "react";
import { PATIENT_MOCK } from "../data/patient.mock";
import { Patient } from "../types/patient";

type PatientContextValue = {
  patient: Patient;
  updatePatient: (changes: Partial<Patient>) => void;
  setPhoto: (uri: string | undefined) => void;
  resetPatient: () => void;
};

const PatientContext = createContext<PatientContextValue | null>(null);

export const PatientProvider = ({ children }: PropsWithChildren) => {
  const [patient, setPatient] = useState<Patient>(PATIENT_MOCK);

  const updatePatient = useCallback((changes: Partial<Patient>) => {
    setPatient((prev) => ({ ...prev, ...changes }));
  }, []);

  const setPhoto = useCallback((uri: string | undefined) => {
    setPatient((prev) => ({ ...prev, avatarUri: uri }));
  }, []);

  const resetPatient = useCallback(() => setPatient(PATIENT_MOCK), []);

  return (
    <PatientContext.Provider value={{ patient, updatePatient, setPhoto, resetPatient }}>
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error("usePatient must be used within PatientProvider");
  return ctx;
};
