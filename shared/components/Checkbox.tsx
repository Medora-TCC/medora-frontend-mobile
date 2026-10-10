import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Check from "lucide-react-native/icons/check";
import { Pressable, Text, View } from "react-native";

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
  error?: string;
};

export const Checkbox = ({ checked, onChange, children, error }: Props) => {
  const theme = useTheme();

  return (
    <View>
      <Pressable
        className="flex-row items-start gap-3 mt-2"
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
      >
        <View
          className="mt-0.5 w-5 h-5 rounded border items-center justify-center"
          style={{
            borderColor: checked ? theme.primary : theme.border,
            backgroundColor: checked ? theme.primary : theme.surface,
          }}
        >
          {checked && ( <Check size={14} color={theme.textInverse} /> )}
        </View>

        <Text
          className="flex-1 text-sm"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {children}
        </Text>
      </Pressable>

      {error && (
        <Text className="text-xs mt-1 ml-8" style={{ color: theme.dangerText, fontFamily: fonts.body, }}>
          {error}
        </Text>
      )}
    </View>
  );
};
