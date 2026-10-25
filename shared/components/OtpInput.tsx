import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View, type TextInputInstance } from "react-native";

type OtpInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
};

export const OtpInput = ({
  value,
  onChangeText,
  length = 6,
  error,
  autoFocus,
}: OtpInputProps) => {
  const theme = useTheme();
  const inputRef = useRef<TextInputInstance>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleChange = (next: string) => {
    const digitsOnly = next.replaceAll(/\D/g, "").slice(0, length);
    onChangeText(digitsOnly);
  };

  const focusInput = () => inputRef.current?.focus();

  const cells = Array.from({ length });
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable onPress={focusInput} className="flex-row justify-between">
      {cells.map((_, index) => {
        const char = value[index] ?? "";
        const isActive = isFocused && index === activeIndex;

        let borderColor = theme.border;
        if (error) {
          borderColor = theme.danger;
        } else if (isActive) {
          borderColor = theme.primary;
        }

        const backgroundColor = error ? theme.dangerSubtle : theme.surface;

        return (
          <View
            key={index}
            className="h-14 w-12 items-center justify-center rounded-md border"
            style={{
              backgroundColor,
              borderColor,
              borderWidth: isActive || error ? 2 : 1,
            }}
          >
            <Text
              className="text-xl"
              style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
              {char}
            </Text>
          </View>
        );
      })}

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus={autoFocus}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        style={{
          position: "absolute",
          opacity: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </Pressable>
  );
};
