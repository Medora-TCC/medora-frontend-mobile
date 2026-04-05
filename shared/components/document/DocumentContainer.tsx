import { useTheme } from "@/providers/ThemeProvider";
import { ScrollView, View } from "react-native";

export const DocumentContainer = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();

  return (
    <ScrollView className="flex-1 px-4" style={{ backgroundColor: theme.surface }} contentContainerStyle={{ paddingVertical: 24 }}>
      <View className="max-w-3xl self-center w-full">
        {children}
      </View>
    </ScrollView>
  );
};