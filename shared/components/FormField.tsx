import { useTheme } from "@/app/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";

export const FormField = ({ label, children }: { label: string; children: React.ReactNode; }) => {
  const theme = useTheme();

  return (
    <View className="mb-4">
      <Text
        className="mb-1 text-sm"
        style={{
          color: theme.textSecondary,
          fontFamily: fonts.body,
        }}
      >
        {label}
      </Text>

      {children}
    </View>
  );
};