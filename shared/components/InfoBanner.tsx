import { useTheme } from "@/providers/ThemeProvider";
import { Text, View } from "react-native";

type Props = { text: string };

export const InfoBanner = ({ text }: Props) => {
  const theme = useTheme();

  return (
    <View
      className="p-3 rounded-lg mt-3"
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <Text
        className="text-xs"
        style={{ color: theme.textSecondary }}
      >
        {text}
      </Text>
    </View>
  );
};