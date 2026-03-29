import { useTheme } from "@/app/providers/ThemeProvider";
import LogoIcon from "@/shared/assets/icons/logo-icon.svg";
import { View } from "react-native";

export const Logo = ({ size = 64 }: { size?: number }) => {
  const theme = useTheme();

  return (
    <View
      className="rounded-2xl items-center justify-center"
      style={{
        width: size,
        height: size,
        backgroundColor: theme.primary,
      }}
    >
      <LogoIcon
        width={size * 0.8}
        height={size * 0.8}
        fill={theme.textInverse}
      />
    </View>
  );
};