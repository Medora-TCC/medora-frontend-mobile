import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";

export const DocumentList = ({ items }: { items: string[] }) => {
  const theme = useTheme();

  return (
    <View className="gap-2">
      {items.map((item, index) => (
        <View key={index} className="flex-row gap-2">
          <Text className="text-base ml-2" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>•</Text>
          
          <Text className="flex-1 text-base" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
};