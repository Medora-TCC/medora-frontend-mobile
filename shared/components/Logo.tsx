import { useTheme } from "@/providers/ThemeProvider";
import Activity from "lucide-react-native/icons/activity";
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
      <Activity size={size * 0.6} color={theme.textInverse} strokeWidth={2} />
    </View>
  );
};
