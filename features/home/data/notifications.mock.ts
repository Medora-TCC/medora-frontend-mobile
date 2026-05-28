export type NotificationItem = {
    id: string;
    title: string;
    description: string;
    time: string;
    icon: "calendar" | "alert" | "message" | "sparkles";
    accent: string;
    background: string;
    unread?: boolean;
};

export const notificationsMock: NotificationItem[] = [
    {
        id: "1",
        title: "Consulta confirmada",
        description: "Sua consulta com a Dra. Ana Paula foi confirmada para amanhã às 14:30.",
        time: "Agora",
        icon: "calendar",
        accent: "#2563EB",
        background: "#DBEAFE",
        unread: true,
    },
    {
        id: "2",
        title: "Lembrete de retorno",
        description: "Você tem um retorno pendente com o especialista nos próximos 3 dias.",
        time: "2h atrás",
        icon: "alert",
        accent: "#D97706",
        background: "#FEF3C7",
        unread: true,
    },
    {
        id: "3",
        title: "Nova mensagem",
        description: "A equipe da clínica respondeu sua última dúvida sobre preparo do exame.",
        time: "Ontem",
        icon: "message",
        accent: "#0F766E",
        background: "#CCFBF1",
        unread: false,
    },
];