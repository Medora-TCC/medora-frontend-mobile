import { useEffect, useState } from "react";

import { listSpecialties, Specialty } from "../api/doctors";

// Se falhar, a tela segue sem os chips de especialidade
export const useSpecialties = () => {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  useEffect(() => {
    let active = true;

    listSpecialties()
      .then((result) => {
        if (active) setSpecialties(result);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return specialties;
};
