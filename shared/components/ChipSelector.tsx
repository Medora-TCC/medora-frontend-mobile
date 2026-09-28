import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text, View } from "react-native";

type Option<T> = {
  value: T;
  label: string;
};

type Props<T> = {
  value?: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  error?: boolean;
};

export const ChipSelector = <T extends string>({ value, options, onChange, error = false }: Props<T>) => {
  const theme = useTheme();

  return (
    <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            className="px-4 py-2 rounded-xl border"
            style={{
              backgroundColor: isSelected ? theme.primary : theme.surface,
              borderColor: isSelected ? theme.primary : error ? theme.danger : theme.border,
            }}
          >
            <Text
              className="text-sm"
              style={{
                color: isSelected ? theme.textInverse : theme.textPrimary,
                fontFamily: fonts.body,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
