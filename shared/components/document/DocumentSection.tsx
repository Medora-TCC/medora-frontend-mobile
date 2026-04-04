import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";

export const DocumentSection = ({ title, children }: { title?: string; children: React.ReactNode; }) => {
  const theme = useTheme();

  return (
    <View className="mb-6">
      {!!(title) && (
        <Text className="text-lg mb-2" style={{ color: theme.textPrimary, fontFamily: fonts.heading, }}>
          {title}
        </Text>
      )}

      <View className="gap-2">
        {children}
      </View>
    </View>
  );
};