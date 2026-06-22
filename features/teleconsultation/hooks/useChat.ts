import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ChatMessage } from "../types";

const formatTime = (date: Date): string =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

export const useChat = () => {
  const { t } = useTranslation("teleconsultation");
  const idRef = useRef(0);
  const nextId = useCallback(() => String(++idRef.current), []);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const now = formatTime(new Date());
    return [
      { id: nextId(), author: t("chat.systemAuthor"), text: t("chat.system.welcome"), time: now, self: false },
      { id: nextId(), author: t("chat.systemAuthor"), text: t("chat.system.noPrescription"), time: now, self: false },
    ];
  });

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setMessages((prev) => [
        ...prev,
        { id: nextId(), author: t("chat.you"), text: trimmed, time: formatTime(new Date()), self: true },
      ]);
    },
    [nextId, t]
  );

  return { messages, sendMessage };
};
