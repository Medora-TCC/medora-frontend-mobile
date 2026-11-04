import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, ScrollView, Text, View } from "react-native";

export type AppointmentSortKey = "date" | "name";

type Props = {
  label: string;
  options: { key: AppointmentSortKey; label: string }[];
  selected: AppointmentSortKey;
  onSelect: (key: AppointmentSortKey) => void;
};

// mesmo visual dos chips de especialidade da busca: rótulo em cima e chips logo abaixo
export const AppointmentSortOptions = ({ label, options, selected, onSelect }: Props) => {
  const theme = useTheme();

  return (
    <View className="mb-4">
      <Text className="text-sm mb-2" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
        {label}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {options.map((option) => {
          const active = option.key === selected;

          return (
            <Pressable
              key={option.key}
              onPress={() => onSelect(option.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className="px-4 py-2 rounded-full border"
              style={{
                backgroundColor: active ? theme.primary : theme.surfaceRaised,
                borderColor: active ? theme.primary : theme.border,
              }}
            >
              <Text
                style={{
                  color: active ? theme.textInverse : theme.textPrimary,
                  fontFamily: fonts.body,
                  fontSize: 12,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};
