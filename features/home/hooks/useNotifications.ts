import { useTranslation } from "react-i18next";
import { MyAppointment } from "@/features/appointment/types/myAppointment";
import { getMyPayments } from "@/features/profile/api/payments";
import { Payment } from "@/features/profile/types/payment";
import * as SecureStore from "expo-secure-store";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { buildNotifications } from "../utils/buildNotifications";

const SEEN_KEY = "medora.notifications.seen";

// Guarda no aparelho o que já foi visto; se o armazenamento falhar (ex.: na web), tudo aparece como novo
const readSeen = async (): Promise<string[]> => {
    try {
        const raw = await SecureStore.getItemAsync(SEEN_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

const writeSeen = async (ids: string[]) => {
    try {
        await SecureStore.setItemAsync(SEEN_KEY, JSON.stringify(ids));
    } catch {}
};

// As consultas vêm de quem já as carrega (o início); aqui só entram os pagamentos e o "já visto"
export const useNotifications = (appointments: MyAppointment[], enabled: boolean) => {
    const [payments, setPayments] = useState<Payment[]>([]);
    const { t } = useTranslation("common");
    const [seen, setSeen] = useState<string[] | null>(null);

    useEffect(() => {
        readSeen().then(setSeen);
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (!enabled) return;
            let active = true;

            getMyPayments()
                .then((result) => {
                    if (active) setPayments(result);
                })
                .catch(() => {});

            return () => {
                active = false;
            };
        }, [enabled]),
    );

    const notifications = useMemo(() => {
        if (!enabled) return [];
        const seenIds = new Set(seen ?? []);
        return buildNotifications(appointments, payments, t).map((item) => ({ ...item, unread: !seenIds.has(item.id) }));
    }, [appointments, payments, seen, enabled, t]);

    // chamado ao fechar a lista: enquanto ela está aberta, o "Novo" continua aparecendo
    const markAllSeen = useCallback(() => {
        const ids = notifications.map((item) => item.id);
        setSeen(ids);
        writeSeen(ids);
    }, [notifications]);

    // enquanto o "já visto" carrega, não pisca a bolinha de novidade
    const hasUnread = seen !== null && notifications.some((item) => item.unread);

    return { notifications, hasUnread, markAllSeen };
};
