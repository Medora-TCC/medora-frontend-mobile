import { useTheme } from "@/providers/ThemeProvider";
import { Pressable, Text, View } from "react-native";

type Props = {
  slots: string[];
  selected?: string;
  onSelect: (slot: string) => void;
};

export const TimeSlotPicker = ({ slots, selected, onSelect }: Props) => {
  const theme = useTheme();

  return (
    <View className="flex-row flex-wrap gap-2">
      {slots.map((slot) => {
        const isSelected = selected === slot;

        return (
          <Pressable
            key={slot}
            onPress={() => onSelect(slot)}
            className="px-4 py-2 rounded-xl border"
            style={{
              backgroundColor: isSelected
                ? theme.primary
                : theme.surface,
              borderColor: isSelected
                ? theme.primary
                : theme.border,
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
              {slot}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};