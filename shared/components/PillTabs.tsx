import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text, View } from "react-native";

type PillTab<T extends string> = {
  key: T;
  label: string;
  count?: number;
};

type PillTabsProps<T extends string> = {
  value: T;
  tabs: PillTab<T>[];
  onChange: (key: T) => void;
};

export const PillTabs = <T extends string>({ value, tabs, onChange }: PillTabsProps<T>) => {
  const theme = useTheme();

  return (
    <View className="flex-row gap-2">
      {tabs.map((tab) => {
        const isActive = tab.key === value;
        const label = tab.count === undefined ? tab.label : `${tab.label} (${tab.count})`;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            className="px-4 py-2 rounded-full"
            style={{
              backgroundColor: isActive ? theme.primarySubtle : "transparent",
              minHeight: 44,
              justifyContent: "center",
            }}
          >
            <Text
              className="text-sm"
              style={{
                color: isActive ? theme.primaryText : theme.textMuted,
                fontFamily: isActive ? fonts.bodySemiBold : fonts.body,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
