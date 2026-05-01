import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useState } from "react";
import { TextInput, TextInputProps, View } from "react-native";

type InputProps = TextInputProps & {
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;

  error?: boolean;
};

export const Input = ({
  leftElement,
  rightElement,
  error,
  editable = true,
  onFocus,
  onBlur,
  ...props
}: InputProps) => {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  let borderColor = theme.border;

  if (error) {
    borderColor = theme.danger;
  } else if (isFocused) {
    borderColor = theme.primary;
  }

  let backgroundColor = editable ? theme.surface : theme.surfaceAlt;

  if (error) {
    backgroundColor = theme.dangerSubtle;
  }

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <View
      className="flex-row items-center h-10 px-3 rounded-md border"
      style={{ backgroundColor, borderColor }}
    >
      {leftElement ? <View className="mr-2">{leftElement}</View> : null}

      <TextInput
        className="flex-1 text-base"
        placeholderTextColor={theme.textMuted}
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
        editable={editable}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />

      {rightElement ? <View className="ml-2">{rightElement}</View> : null}
    </View>
  );
};