import { useTheme } from "@/app/providers/ThemeProvider";
import LogoIcon from "@/shared/assets/icons/logo-icon.svg";
import { View } from "react-native";

export const Logo = ({ size = 64 }: { size?: number }) => {
  const theme = useTheme();

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.primary,
      }}
    >
      <LogoIcon
        width={size * 0.5}
        height={size * 0.5}
        fill={theme.textInverse}
      />
    </View>
  );
};