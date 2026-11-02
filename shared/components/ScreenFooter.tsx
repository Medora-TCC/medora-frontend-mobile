import { useTheme } from "@/providers/ThemeProvider";
import { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Rodapé fixo com os botões da tela: mesma altura em todas, acima da barra de gestos do celular
export const ScreenFooter = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="px-4 pt-3"
      style={{
        paddingBottom: insets.bottom + 12,
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
        borderTopWidth: 1,
      }}
    >
      {children}
    </View>
  );
};
