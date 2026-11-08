import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { getMyPayments } from "../api/payments";
import { Payment } from "../types/payment";

export type PaymentsHistoryStatus = "loading" | "ready" | "error";

export const usePaymentsHistory = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState<PaymentsHistoryStatus>("loading");
  const [refreshing, setRefreshing] = useState(false);

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    try {
      const result = await getMyPayments();
      if (id !== requestId.current) return;
      setPayments(result);
      setStatus("ready");
    } catch {
      // se a lista já estava na tela (ex.: puxar para atualizar sem internet), mantém o que há
      if (id === requestId.current) setStatus((current) => (current === "ready" ? current : "error"));
    }
  }, []);

  // ao voltar de um pagamento ou cancelamento, a lista já aparece atualizada
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const reload = useCallback(() => {
    setStatus("loading");
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  return { payments, status, reload, refresh, refreshing };
};
