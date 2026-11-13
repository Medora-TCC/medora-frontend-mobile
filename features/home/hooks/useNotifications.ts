import { useTranslation } from "react-i18next";
import { MyAppointment } from "@/features/appointment/types/myAppointment";
import { getMyPayments } from "@/features/profile/api/payments";
import { Payment } from "@/features/profile/types/payment";
import * as SecureStore from "expo-secure-store";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listNotifications, markAllNotificationsRead, ServerNotification } from "../api/notifications";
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

// As consultas vêm de quem já as carrega (o início); aqui entram os pagamentos, o histórico do servidor e o "já visto"
export const useNotifications = (appointments: MyAppointment[], enabled: boolean) => {
    const [payments, setPayments] = useState<Payment[]>([]);
    // null: o servidor não respondeu, e o histórico sai das consultas como antes
    const [server, setServer] = useState<ServerNotification[] | null>(null);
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

            listNotifications()
                .then((result) => {
                    if (active) setServer(result.items);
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
        // os do servidor já dizem se foram lidos; os montados aqui usam o "já visto" do aparelho
        return buildNotifications(appointments, payments, t, server).map((item) => ({
            ...item,
            unread: item.unread ?? !seenIds.has(item.id),
        }));
    }, [appointments, payments, server, seen, enabled, t]);

    // chamado ao fechar a lista: enquanto ela está aberta, o "Novo" continua aparecendo
    const markAllSeen = useCallback(() => {
        const ids = notifications.filter((item) => !item.id.startsWith("server:")).map((item) => item.id);
        setSeen(ids);
        writeSeen(ids);

        if (server?.some((item) => !item.isRead)) {
            setServer((previous) => previous?.map((item) => ({ ...item, isRead: true })) ?? previous);
            markAllNotificationsRead().catch(() => {});
        }
    }, [notifications, server]);

    // enquanto o "já visto" carrega, não pisca a bolinha de novidade
    const hasUnread = seen !== null && notifications.some((item) => item.unread);

    return { notifications, hasUnread, markAllSeen };
};
