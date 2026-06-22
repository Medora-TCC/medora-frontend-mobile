import { useTheme } from "@/providers/ThemeProvider";
import { ensureHitSlop } from "@/shared/a11y/touchTarget";
import { Input } from "@/shared/components/Input";
import { fonts } from "@/shared/theme/constants/fonts";
import { Send, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import type { ChatMessage } from "../types";
import { ChatMessageBubble } from "./ChatMessageBubble";

type Props = {
  visible: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSend: (text: string) => void;
};

export const ChatPanel = ({ visible, onClose, messages, onSend }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("teleconsultation");
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  const handleSend = () => {
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ backgroundColor: theme.overlayBackdrop }}
      >
        <Pressable
          className="flex-1"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("chat.a11y.close")}
        />

        <View className="rounded-t-3xl pt-5" style={{ backgroundColor: theme.surface, maxHeight: "80%" }}>
          <View className="flex-row items-center justify-between px-4 pb-3">
            <Text style={{ color: theme.textPrimary, fontFamily: fonts.heading, fontSize: 18 }}>
              {t("chat.title")}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t("chat.a11y.close")}
              hitSlop={ensureHitSlop(22, 22)}
            >
              <X size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            ref={scrollRef}
            className="px-4"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 ? (
              <Text className="py-8 text-center" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
                {t("chat.empty")}
              </Text>
            ) : (
              messages.map((m) => <ChatMessageBubble key={m.id} message={m} />)
            )}
          </ScrollView>

          <View className="flex-row items-center gap-2 px-4 pb-8 pt-3">
            <View className="flex-1">
              <Input
                placeholder={t("chat.placeholder")}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={handleSend}
                returnKeyType="send"
              />
            </View>
            <Pressable
              onPress={handleSend}
              accessibilityRole="button"
              accessibilityLabel={t("chat.send")}
              hitSlop={ensureHitSlop(48, 48)}
              className="h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: theme.primary }}
            >
              <Send size={20} color={theme.textInverse} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
