import { ConsultationType } from "@/features/appointment/types/appointment";
import { AppointmentStatus, isPayableStatus, MyAppointment } from "@/features/appointment/types/myAppointment";
import { Payment, PaymentStatus } from "@/features/profile/types/payment";
import type { TFunction } from "i18next";
import { NotificationItem } from "../types/notification";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
// cancelamento e pagamento antigos já não são novidade
const RECENT_WINDOW_MS = 7 * DAY_MS;
const PAYMENT_WINDOW_MS = 30 * DAY_MS;

const startOf = (appointment: MyAppointment) =>
    appointment.startDateTime ? Date.parse(appointment.startDateTime) : Number.NaN;

const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// "Hoje 14:30", "Amanhã 09:00" ou "12/11 10:00"; o horário é o do médico, como no resto do app
const whenLabel = (appointment: MyAppointment, now: number, t: TFunction) => {
    const start = new Date(startOf(appointment));
    const tomorrow = new Date(now + DAY_MS);

    if (isSameDay(start, new Date(now))) return t("notifications.today", { time: appointment.time });
    if (isSameDay(start, tomorrow)) return t("notifications.tomorrow", { time: appointment.time });
    return `${appointment.date.slice(0, 5)} ${appointment.time}`;
};

const fromAppointment = (appointment: MyAppointment, now: number, t: TFunction): NotificationItem | undefined => {
    const start = startOf(appointment);
    if (Number.isNaN(start)) return undefined;

    const base = {
        time: whenLabel(appointment, now, t),
        href: "/(tabs)/list" as const,
        at: start,
        urgent: false,
    };
    const when = t("notifications.when", { date: appointment.date, time: appointment.time });
    const doctor = appointment.doctorName;
    const isAhead = start > now;

    if (appointment.status === AppointmentStatus.Canceled) {
        if (now - start > RECENT_WINDOW_MS) return undefined;
        return {
            ...base,
            id: `canceled:${appointment.id}`,
            title: t("notifications.canceled.title"),
            description: t(
                appointment.cancellationReason === "ConfirmationExpired"
                    ? "notifications.canceled.expired"
                    : "notifications.canceled.description",
                { doctor, when },
            ),
            icon: "alert",
            tone: "danger",
        };
    }

    if (!isAhead) return undefined;

    if (appointment.status === AppointmentStatus.Confirmed && start - now <= DAY_MS) {
        const online = appointment.consultationType === ConsultationType.TELEMEDICINE;
        return {
            ...base,
            id: `soon:${appointment.id}`,
            urgent: true,
            title: t(start - now <= HOUR_MS ? "notifications.soon.titleSoon" : "notifications.soon.titleReminder"),
            description: t(online ? "notifications.soon.online" : "notifications.soon.inPerson", {
                doctor,
                time: appointment.time,
            }),
            icon: "calendar",
            tone: "primary",
        };
    }

    switch (appointment.status) {
        case AppointmentStatus.Confirmed:
            return {
                ...base,
                id: `confirmed:${appointment.id}`,
                title: t("notifications.confirmed.title"),
                description: t("notifications.confirmed.description", { doctor, when }),
                icon: "check",
                tone: "success",
            };
        case AppointmentStatus.AwaitingConfirmation:
            return {
                ...base,
                id: `awaiting:${appointment.id}`,
                title: t("notifications.awaiting.title"),
                description: t("notifications.awaiting.description", { doctor, when }),
                icon: "calendar",
                tone: "primary",
            };
        case AppointmentStatus.RescheduleNeeded:
            return {
                ...base,
                id: `reschedule:${appointment.id}`,
                urgent: true,
                title: t("notifications.reschedule.title"),
                description: t("notifications.reschedule.description", { doctor, when }),
                icon: "alert",
                tone: "warning",
            };
        default:
            // teleconsulta agendada e ainda não paga: o horário só fica garantido com o pagamento
            if (isPayableStatus(appointment.status) && appointment.consultationType === ConsultationType.TELEMEDICINE) {
                return {
                    ...base,
                    id: `pay:${appointment.id}`,
                    urgent: true,
                    title: t("notifications.pay.title"),
                    description: t("notifications.pay.description", { doctor, when }),
                    icon: "card",
                    tone: "warning",
                };
            }
            return undefined;
    }
};

const formatPaymentDay = (iso: string) => {
    const date = new Date(iso);
    return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const fromPayment = (payment: Payment, now: number, t: TFunction): NotificationItem | undefined => {
    if (now - Date.parse(payment.date) > PAYMENT_WINDOW_MS) return undefined;

    const base = {
        time: formatPaymentDay(payment.date),
        href: "/(profile)/payments" as const,
        icon: "card" as const,
        at: Date.parse(payment.date),
        urgent: false,
    };

    if (payment.status === PaymentStatus.REFUNDED) {
        return {
            ...base,
            id: `refunded:${payment.id}`,
            title: t("notifications.refunded.title"),
            description: t("notifications.refunded.description", { doctor: payment.doctorName }),
            tone: "success",
        };
    }

    if (payment.status === PaymentStatus.FAILED) {
        return {
            ...base,
            id: `failed:${payment.id}`,
            urgent: true,
            title: t("notifications.failed.title"),
            description: t("notifications.failed.description", { doctor: payment.doctorName }),
            tone: "danger",
        };
    }

    return undefined;
};

const isDefined = <T,>(value: T | undefined): value is T => value !== undefined;

// Não há notificações no backend: elas saem do estado atual das consultas e dos pagamentos.
// Primeiro o que pede ação, do mais próximo ao mais distante; depois o resto, do mais recente ao mais antigo.
export const buildNotifications = (
    appointments: MyAppointment[],
    payments: Payment[],
    t: TFunction,
    now = Date.now(),
): NotificationItem[] => {
    const all = [
        ...appointments.map((appointment) => fromAppointment(appointment, now, t)),
        ...payments.map((payment) => fromPayment(payment, now, t)),
    ].filter(isDefined);

    const urgent = all.filter((n) => n.urgent).sort((a, b) => a.at - b.at);
    const updates = all.filter((n) => !n.urgent).sort((a, b) => b.at - a.at);

    return [...urgent, ...updates];
};
