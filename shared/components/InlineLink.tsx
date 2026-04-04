import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text } from "react-native";

export const InlineLink = ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void; }) => {
  const theme = useTheme();

  return (
    <Text onPress={onPress} style={{ color: theme.accent, fontFamily: fonts.body, textDecorationLine: "underline" }}>
      {children}
    </Text>
  );
};