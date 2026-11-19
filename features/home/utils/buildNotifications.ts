import { ConsultationType } from "@/features/appointment/types/appointment";
import { AppointmentStatus, isPayableStatus, MyAppointment } from "@/features/appointment/types/myAppointment";
import { Payment, PaymentStatus } from "@/features/profile/types/payment";
import type { TFunction } from "i18next";
import type { ServerNotification } from "../api/notifications";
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

    // concluída: já dá para avaliar o médico (o botão fica no histórico)
    if (appointment.status === AppointmentStatus.Completed) {
        if (now - start > RECENT_WINDOW_MS) return undefined;
        return {
            ...base,
            id: `completed:${appointment.id}`,
            title: t("notifications.completed.title"),
            description: t("notifications.completed.description", { doctor }),
            icon: "check",
            tone: "success",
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

const serverLook = (category: string): Pick<NotificationItem, "icon" | "tone" | "href"> => {
    switch (category) {
        case "AppointmentConfirmed":
        case "AppointmentCompleted":
            return { icon: "check", tone: "success", href: "/(tabs)/list" };
        case "AppointmentCanceled":
            return { icon: "alert", tone: "danger", href: "/(tabs)/list" };
        case "AppointmentRescheduleNeeded":
            return { icon: "alert", tone: "warning", href: "/(tabs)/list" };
        case "PaymentRefunded":
        case "PaymentApproved":
            return { icon: "card", tone: "success", href: "/(profile)/payments" };
        default:
            return { icon: "calendar", tone: "primary", href: "/(tabs)/list" };
    }
};

const formatSentAt = (iso: string, now: number, t: TFunction) => {
    const date = new Date(iso);
    const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    if (isSameDay(date, new Date(now))) return t("notifications.today", { time });
    return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")} ${time}`;
};

// O servidor grava título e texto em português. Com a consulta na lista, o texto é montado de novo no idioma do
// app (mesmas frases dos avisos daqui); sem ela, ou numa categoria nova, fica o texto do servidor.
const serverText = (
    item: ServerNotification,
    appointment: MyAppointment | undefined,
    t: TFunction,
): Pick<NotificationItem, "title" | "description"> => {
    if (!appointment) return { title: item.title, description: item.content };

    const doctor = appointment.doctorName;
    const when = t("notifications.when", { date: appointment.date, time: appointment.time });

    switch (item.category) {
        case "AppointmentConfirmed":
            return { title: t("notifications.confirmed.title"), description: t("notifications.confirmed.description", { doctor, when }) };
        case "AppointmentCanceled":
            return { title: t("notifications.canceled.title"), description: t("notifications.canceled.description", { doctor, when }) };
        case "AppointmentRescheduleNeeded":
            return { title: t("notifications.reschedule.title"), description: t("notifications.reschedule.description", { doctor, when }) };
        case "PaymentRefunded":
            return { title: t("notifications.refunded.title"), description: t("notifications.refunded.description", { doctor }) };
        case "AppointmentCompleted":
            return { title: t("notifications.completed.title"), description: t("notifications.completed.description", { doctor }) };
        case "AppointmentRemminder":
            return {
                title: t("notifications.soon.titleReminder"),
                description: t(
                    appointment.consultationType === ConsultationType.TELEMEDICINE
                        ? "notifications.soon.online"
                        : "notifications.soon.inPerson",
                    { doctor, time: appointment.time },
                ),
            };
        default:
            return { title: item.title, description: item.content };
    }
};

const fromServer = (
    item: ServerNotification,
    appointments: Map<string, MyAppointment>,
    now: number,
    t: TFunction,
): NotificationItem => ({
    ...serverLook(item.category),
    ...serverText(item, item.appointmentId == null ? undefined : appointments.get(String(item.appointmentId)), t),
    id: `server:${item.id}`,
    time: formatSentAt(item.createdAt, now, t),
    at: Date.parse(item.createdAt),
    urgent: false,
    unread: !item.isRead,
});

// Em cima, o que pede ação agora (pagar, remarcar, entrar), montado do estado das consultas e dos pagamentos,
// do mais próximo ao mais distante. Embaixo, o histórico que o servidor guarda, do mais recente ao mais antigo;
// sem ele (falha ou servidor antigo), o histórico também sai do estado das consultas.
export const buildNotifications = (
    appointments: MyAppointment[],
    payments: Payment[],
    t: TFunction,
    server: ServerNotification[] | null = null,
    now = Date.now(),
): NotificationItem[] => {
    const all = [
        ...appointments.map((appointment) => fromAppointment(appointment, now, t)),
        ...payments.map((payment) => fromPayment(payment, now, t)),
    ].filter(isDefined);

    const urgent = all.filter((n) => n.urgent).sort((a, b) => a.at - b.at);
    const byId = new Map(appointments.map((appointment) => [appointment.id, appointment]));
    const updates = server
        ? server.map((item) => fromServer(item, byId, now, t)).sort((a, b) => b.at - a.at)
        : all.filter((n) => !n.urgent).sort((a, b) => b.at - a.at);

    return [...urgent, ...updates];
};
