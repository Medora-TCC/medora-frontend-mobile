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
    unread?: boolean;
};
