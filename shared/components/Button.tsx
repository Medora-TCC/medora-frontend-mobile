import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
};

export const Button = ({ title, onPress, variant = "primary" }: ButtonProps) => {
  const theme = useTheme();

  const getStyles = () => {
    switch (variant) {
      case "secondary":
        return {
          backgroundColor: theme.surfaceRaised,
          borderColor: theme.border,
          textColor: theme.textPrimary,
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          borderColor: theme.primary,
          textColor: theme.primary,
        };
      default:
        return {
          backgroundColor: theme.primary,
          borderColor: theme.primary,
          textColor: theme.textInverse,
        };
    }
  };

  const styles = getStyles();

  return (
    <Pressable
      onPress={onPress}
      className="h-12 items-center justify-center rounded-lg border px-6"
      style={{ backgroundColor: styles.backgroundColor, borderColor: styles.borderColor }}
    >
      <Text
        className="text-base"
        style={{ color: styles.textColor, fontFamily: fonts.body }}
      >
        {title}
      </Text>
    </Pressable>
  );
};