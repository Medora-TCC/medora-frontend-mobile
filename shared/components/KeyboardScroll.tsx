import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type KeyboardScrollProps = {
  children: ReactNode;
  // telas de login e afins: conteúdo no meio da tela, e rolável quando o teclado abre
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

// Rolagem das telas com formulário: ao tocar num campo, a tela rola até ele ficar acima do teclado.
// Tocar fora fecha o teclado sem perder o toque nos botões (keyboardShouldPersistTaps).
// Não aceita className: o uniwind só converte className nos componentes do próprio React Native.
export const KeyboardScroll = ({ children, centered, style, contentContainerStyle }: KeyboardScrollProps) => {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAwareScrollView
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        // centralizada, a tela não tem rodapé: a margem de baixo desvia da barra de navegação do celular
        centered && { flexGrow: 1, justifyContent: "center", paddingTop: 24, paddingBottom: insets.bottom + 24 },
        contentContainerStyle,
      ]}
    >
      {children}
    </KeyboardAwareScrollView>
  );
};
