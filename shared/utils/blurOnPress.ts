import { Platform } from "react-native";

export const blurActiveElement = () => {
  if (Platform.OS !== "web") return;
  const active = (globalThis as { document?: Document }).document?.activeElement as
    | HTMLElement
    | null
    | undefined;
  active?.blur?.();
};

export const withBlur = (onPress: () => void) => () => {
  blurActiveElement();
  onPress();
};
