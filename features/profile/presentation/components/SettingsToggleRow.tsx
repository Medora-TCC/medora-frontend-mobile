import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Switch, Text, View } from "react-native";

type SettingsToggleRowProps = {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  description?: string;
};

export const SettingsToggleRow = ({
  label,
  value,
  onValueChange,
  description,
}: SettingsToggleRowProps) => {
  const theme = useTheme();

  return (
    <View className="flex-row items-center gap-3">
      <View className="flex-1">
        <Text
          className="text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.body }}
        >
          {label}
        </Text>
        {description && (
          <Text
            className="text-xs mt-0.5"
            style={{ color: theme.textMuted, fontFamily: fonts.body }}
          >
            {description}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.surfaceOverlay, true: theme.primary }}
        thumbColor={theme.surface}
      />
    </View>
  );
};
