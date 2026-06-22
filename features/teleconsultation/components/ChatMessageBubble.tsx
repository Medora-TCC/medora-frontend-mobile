import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";

import type { ChatMessage } from "../types";

type Props = {
  message: ChatMessage;
};

export const ChatMessageBubble = ({ message }: Props) => {
  const theme = useTheme();
  const { author, text, time, self } = message;

  return (
    <View className={`mb-3 flex-col gap-0.5 ${self ? "items-end" : "items-start"}`}>
      {!self && (
        <Text className="ml-1 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
          {author}
        </Text>
      )}

      <View
        className={`max-w-[85%] rounded-2xl px-3 py-2 ${self ? "rounded-tr-sm" : "rounded-tl-sm"}`}
        style={{ backgroundColor: self ? theme.primary : theme.surfaceRaised }}
      >
        <Text style={{ color: self ? theme.textInverse : theme.textPrimary, fontFamily: fonts.body, fontSize: 14 }}>
          {text}
        </Text>
      </View>

      <Text className="mx-1 text-[10px]" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
        {time}
      </Text>
    </View>
  );
};
