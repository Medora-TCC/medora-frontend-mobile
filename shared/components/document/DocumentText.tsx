import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text } from "react-native";

export const DocumentText = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();

  return (
    <Text className="text-base" style={{ color: theme.textSecondary, fontFamily: fonts.body, }}>
      {children}
    </Text>
  );
};