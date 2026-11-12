import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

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
export const KeyboardScroll = ({ children, centered, style, contentContainerStyle }: KeyboardScrollProps) => (
  <KeyboardAwareScrollView
    bottomOffset={24}
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
    style={[{ flex: 1 }, style]}
    contentContainerStyle={[
      centered && { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
      contentContainerStyle,
    ]}
  >
    {children}
  </KeyboardAwareScrollView>
);
