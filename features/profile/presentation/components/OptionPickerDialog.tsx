import { useTheme } from "@/providers/ThemeProvider";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import Check from "lucide-react-native/icons/check";
import { Pressable, Text, View } from "react-native";

type Option<T> = {
  value: T;
  label: string;
};

type Props<T> = {
  visible: boolean;
  title: string;
  options: Option<T>[];
  value: T;
  onSelect: (value: T) => void;
  onClose: () => void;
};

// escolha de uma opção numa lista; tocar aplica e fecha
export const OptionPickerDialog = <T extends string>({ visible, title, options, value, onSelect, onClose }: Props<T>) => {
  const theme = useTheme();

  return (
    <Dialog visible={visible} onClose={onClose} title={title}>
      <View className="gap-2" accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <Pressable
              key={option.value}
              onPress={() => {
                onSelect(option.value);
                onClose();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              className="flex-row items-center justify-between rounded-xl border px-4 py-3"
              style={{
                backgroundColor: selected ? theme.primarySubtle : theme.surface,
                borderColor: selected ? theme.primary : theme.border,
              }}
            >
              <Text
                className="text-base"
                style={{ color: theme.textPrimary, fontFamily: selected ? fonts.bodySemiBold : fonts.body }}
              >
                {option.label}
              </Text>
              {selected && <Check size={18} color={theme.primary} />}
            </Pressable>
          );
        })}
      </View>
    </Dialog>
  );
};
