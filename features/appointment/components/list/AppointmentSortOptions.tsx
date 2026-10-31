import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text, View } from "react-native";

export type AppointmentSortOrder = "asc" | "desc";

type Props = {
  label: string;
  options: { key: AppointmentSortOrder; label: string }[];
  selected: AppointmentSortOrder;
  onSelect: (order: AppointmentSortOrder) => void;
};

export const AppointmentSortOptions = ({ label, options, selected, onSelect }: Props) => {
  const theme = useTheme();

  return (
    <View className="flex-row items-center gap-2 mb-3">
      <Text className="text-xs" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
        {label}
      </Text>
      {options.map((option) => {
        const active = option.key === selected;

        return (
          <Pressable
            key={option.key}
            onPress={() => onSelect(option.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className="px-3 py-2 rounded-lg border"
            style={{
              backgroundColor: active ? theme.primary : theme.surfaceRaised,
              borderColor: active ? theme.primary : theme.border,
            }}
          >
            <Text
              className="text-xs"
              style={{ color: active ? theme.textInverse : theme.textPrimary, fontFamily: fonts.body }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
