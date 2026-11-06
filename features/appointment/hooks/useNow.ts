import { useEffect, useState } from "react";

// hora atual que se atualiza sozinha, para liberar ações por horário sem precisar recarregar a tela
export const useNow = (intervalMs = 30_000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
};
