import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ActivityIndicator, Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
  disabled?: boolean;
  // chamada em andamento: mostra o carregando e bloqueia novos toques
  loading?: boolean;
};

export const Button = ({ title, onPress, variant = "primary", disabled = false, loading = false }: ButtonProps) => {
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
  const blocked = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      className="h-12 flex-row items-center justify-center gap-2 rounded-lg border px-6"
      style={{
        backgroundColor: styles.backgroundColor,
        borderColor: styles.borderColor,
        opacity: disabled && !loading ? 0.5 : 1,
      }}
    >
      {loading && <ActivityIndicator size="small" color={styles.textColor} />}
      {/* mesma fonte e tamanho em todo o app; uma linha só, encolhendo um pouco se o texto (en/es) for maior que o botão */}
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={{ color: styles.textColor, fontFamily: fonts.bodySemiBold, fontSize: 15 }}
      >
        {title}
      </Text>
    </Pressable>
  );
};
