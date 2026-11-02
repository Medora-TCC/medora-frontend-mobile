export type NotificationTone = "primary" | "success" | "warning" | "danger";

export type NotificationItem = {
    // muda quando o estado muda (ex.: confirmada -> cancelada), para a novidade aparecer de novo
    id: string;
    title: string;
    description: string;
    time: string;
    icon: "calendar" | "alert" | "check" | "card";
    tone: NotificationTone;
    href: "/(appointment)/list" | "/(profile)/payments";
    // pede uma ação do paciente (pagar, remarcar, entrar na consulta): vai para a seção de cima
    urgent: boolean;
    // data da consulta ou do pagamento, usada para ordenar
    at: number;
    unread?: boolean;
};
