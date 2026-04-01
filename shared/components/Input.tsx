import { useTheme } from "@/app/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { TextInput, View } from "react-native";

type InputProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;

  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;

  secureTextEntry?: boolean;
};

export const Input = ({ value, onChangeText, placeholder, secureTextEntry, leftElement, rightElement }: InputProps) => {
  const theme = useTheme();

  return (
    <View
      className="flex-row items-center h-10 px-3 rounded-md border"
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
      }}
    >
      {leftElement && <View className="mr-2">{leftElement}</View>}

      <TextInput
        className="flex-1 text-base"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        secureTextEntry={secureTextEntry}
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      />

      {rightElement && <View className="ml-2">{rightElement}</View>}
    </View>
  );
};