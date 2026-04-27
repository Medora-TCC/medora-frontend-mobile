import { useTheme } from "@/providers/ThemeProvider";
import { Pressable, Text, View } from "react-native";

type Option<T> = {
  value: T;
  label: string;
};

type Props<T> = {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
};

export const SegmentedSelector = <T extends string | number>({ value, options, onChange }: Props<T>) => {
  const theme = useTheme();

  return (
    <View
      className="flex-row rounded-xl border p-1"
      style={{ borderColor: theme.border }}
    >
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            key={String(option.value)}
            onPress={() => onChange(option.value)}
            className="flex-1 items-center py-2 rounded-lg"
            style={{
              backgroundColor: isSelected
                ? theme.primary
                : theme.surface,
            }}
          >
            <Text
              className="text-sm"
              style={{
                color: isSelected
                  ? theme.textInverse
                  : theme.textPrimary,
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