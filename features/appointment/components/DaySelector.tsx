import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text } from "react-native";

import { fromIsoDate } from "../utils/date";

type Props = {
  days: string[];
  selected?: string;
  onSelect: (day: string) => void;
};

export const DaySelector = ({ days, selected, onSelect }: Props) => {
  const theme = useTheme();
  const { i18n } = useTranslation();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {days.map((day) => {
        const isSelected = selected === day;
        const date = fromIsoDate(day);

        return (
          <Pressable
            key={day}
            onPress={() => onSelect(day)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={date.toLocaleDateString(i18n.language, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
            className="w-16 items-center py-2 rounded-xl border"
            style={{
              backgroundColor: isSelected ? theme.primary : theme.surface,
              borderColor: isSelected ? theme.primary : theme.border,
            }}
          >
            <Text
              className="text-xs uppercase"
              style={{ color: isSelected ? theme.textInverse : theme.textSecondary }}
            >
              {date.toLocaleDateString(i18n.language, { weekday: "short" })}
            </Text>

            <Text
              className="text-lg"
              style={{
                color: isSelected ? theme.textInverse : theme.textPrimary,
                fontFamily: fonts.heading,
              }}
            >
              {date.getDate()}
            </Text>

            <Text
              className="text-xs"
              style={{ color: isSelected ? theme.textInverse : theme.textSecondary }}
            >
              {date.toLocaleDateString(i18n.language, { month: "short" })}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};
