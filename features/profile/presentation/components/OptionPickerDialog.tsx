import { useTheme } from "@/providers/ThemeProvider";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import Check from "lucide-react-native/icons/check";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

type Option<T> = {
  value: T;
  label: string;
};

type Props<T> = {
  visible: boolean;
  title: string;
  options: Option<T>[];
  value: T;
  // pode devolver promise (ex.: troca de idioma); o diálogo espera antes de fechar
  onSelect: (value: T) => unknown;
  onClose: () => void;
};

// escolha de uma opção numa lista; tocar aplica e fecha
export const OptionPickerDialog = <T extends string>({ visible, title, options, value, onSelect, onClose }: Props<T>) => {
  const theme = useTheme();
  const [pending, setPending] = useState<T | null>(null);

  // trocar tema ou idioma redesenha o app inteiro e trava a tela por um instante:
  // mostra o carregando na opção primeiro e só aplica depois que ele aparecer
  const choose = (next: T) => {
    if (pending) return;
    if (next === value) return onClose();

    setPending(next);
    setTimeout(async () => {
      try {
        await onSelect(next);
      } finally {
        setPending(null);
        onClose();
      }
    }, 50);
  };

  return (
    <Dialog visible={visible} onClose={onClose} title={title}>
      <View className="gap-2" accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = option.value === value;
          const loading = option.value === pending;

          return (
            <Pressable
              key={option.value}
              onPress={() => choose(option.value)}
              disabled={!!pending}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, busy: loading }}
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
              {loading ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                selected && <Check size={18} color={theme.primary} />
              )}
            </Pressable>
          );
        })}
      </View>
    </Dialog>
  );
};
