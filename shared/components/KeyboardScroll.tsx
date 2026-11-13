import { ReactElement, ReactNode, useEffect, useRef } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControlProps,
  StyleProp,
  TextInput,
  ViewStyle,
} from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardAwareScrollViewRef,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type KeyboardScrollProps = {
  children: ReactNode;
  // telas de login e afins: conteúdo no meio da tela, e rolável quando o teclado abre
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  // puxar para atualizar, igual ao das listas
  refreshControl?: ReactElement<RefreshControlProps>;
};

// distância entre o campo em foco e o teclado
const BOTTOM_OFFSET = 24;

// Rolagem das telas com formulário: ao tocar num campo, a tela rola até ele ficar acima do teclado.
// Tocar fora fecha o teclado sem perder o toque nos botões (keyboardShouldPersistTaps).
// Não aceita className: o uniwind só converte className nos componentes do próprio React Native.
export const KeyboardScroll = ({ children, centered, style, contentContainerStyle, refreshControl }: KeyboardScrollProps) => {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const offset = useRef(0);

  // Tocando direto num campo do fim (ex.: CVV), a biblioteca calcula a rolagem quando o teclado começa a abrir,
  // antes de existir espaço embaixo, e para no meio. Com o teclado aberto e o espaço no layout, mede onde o campo
  // ficou e rola só o que falta para ele aparecer acima do teclado.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const subscription = KeyboardEvents.addListener("keyboardDidShow", ({ height }) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput();
        input?.measureInWindow((_x, y, _width, inputHeight) => {
          const keyboardTop = Dimensions.get("window").height - height;
          const hidden = y + inputHeight + BOTTOM_OFFSET - keyboardTop;
          if (hidden > 0) scrollRef.current?.scrollTo({ y: offset.current + hidden, animated: true });
        });
      }, 150);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  const trackOffset = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = event.nativeEvent.contentOffset.y;
  };

  return (
    <KeyboardAwareScrollView
      ref={scrollRef}
      bottomOffset={BOTTOM_OFFSET}
      onScroll={trackOffset}
      // "layout": o espaço do teclado é uma View no fim da rolagem; o modo padrão usa um recurso nativo que
      // no celular não abria espaço suficiente e o campo de baixo (CVV) ficava atrás do teclado
      mode="layout"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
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
