import { ConsultationType } from "@/features/appointment/types/appointment";
import { AppointmentStatus, isPayableStatus, MyAppointment } from "@/features/appointment/types/myAppointment";
import { Payment, PaymentStatus } from "@/features/profile/types/payment";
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
const whenLabel = (appointment: MyAppointment, now: number) => {
    const start = new Date(startOf(appointment));
    const tomorrow = new Date(now + DAY_MS);

    if (isSameDay(start, new Date(now))) return `Hoje ${appointment.time}`;
    if (isSameDay(start, tomorrow)) return `Amanhã ${appointment.time}`;
    return `${appointment.date.slice(0, 5)} ${appointment.time}`;
};

const fromAppointment = (appointment: MyAppointment, now: number): NotificationItem | undefined => {
    const start = startOf(appointment);
    if (Number.isNaN(start)) return undefined;

    const base = {
        time: whenLabel(appointment, now),
        href: "/(appointment)/list" as const,
        at: start,
        urgent: false,
    };
    const when = `${appointment.date} às ${appointment.time}`;
    const isAhead = start > now;

    if (appointment.status === AppointmentStatus.Canceled) {
        if (now - start > RECENT_WINDOW_MS) return undefined;
        return {
            ...base,
            id: `canceled:${appointment.id}`,
            title: "Consulta cancelada",
            description:
                appointment.cancellationReason === "ConfirmationExpired"
                    ? `${appointment.doctorName} não confirmou a consulta de ${when} a tempo. O valor reservado foi liberado no seu cartão.`
                    : `A consulta com ${appointment.doctorName} de ${when} foi cancelada.`,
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
            title: start - now <= HOUR_MS ? "Sua consulta começa em breve" : "Lembrete de consulta",
            description: online
                ? `Teleconsulta com ${appointment.doctorName} às ${appointment.time}. A sala abre pelo card no início.`
                : `Consulta com ${appointment.doctorName} às ${appointment.time}.`,
            icon: "calendar",
            tone: "primary",
        };
    }

    switch (appointment.status) {
        case AppointmentStatus.Confirmed:
            return {
                ...base,
                id: `confirmed:${appointment.id}`,
                title: "Consulta confirmada",
                description: `Sua consulta com ${appointment.doctorName} está confirmada para ${when}.`,
                icon: "check",
                tone: "success",
            };
        case AppointmentStatus.AwaitingConfirmation:
            return {
                ...base,
                id: `awaiting:${appointment.id}`,
                title: "Aguardando confirmação",
                description: `${appointment.doctorName} ainda vai confirmar a consulta de ${when}.`,
                icon: "calendar",
                tone: "primary",
            };
        case AppointmentStatus.RescheduleNeeded:
            return {
                ...base,
                id: `reschedule:${appointment.id}`,
                urgent: true,
                title: "Consulta precisa ser remarcada",
                description: `O horário de ${when} com ${appointment.doctorName} não vai acontecer. Escolha um novo horário.`,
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
                    title: "Pagamento pendente",
                    description: `Pague a teleconsulta com ${appointment.doctorName} para garantir o horário de ${when}.`,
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

const fromPayment = (payment: Payment, now: number): NotificationItem | undefined => {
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
            title: "Reembolso feito",
            description: `O pagamento da consulta com ${payment.doctorName} foi devolvido.`,
            tone: "success",
        };
    }

    if (payment.status === PaymentStatus.FAILED) {
        return {
            ...base,
            id: `failed:${payment.id}`,
            urgent: true,
            title: "Pagamento não aprovado",
            description: `O pagamento da consulta com ${payment.doctorName} não foi aprovado. Tente outro cartão.`,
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
    now = Date.now(),
): NotificationItem[] => {
    const all = [
        ...appointments.map((appointment) => fromAppointment(appointment, now)),
        ...payments.map((payment) => fromPayment(payment, now)),
    ].filter(isDefined);

    const urgent = all.filter((n) => n.urgent).sort((a, b) => a.at - b.at);
    const updates = all.filter((n) => !n.urgent).sort((a, b) => b.at - a.at);

    return [...urgent, ...updates];
};
