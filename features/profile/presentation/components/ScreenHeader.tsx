import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { Pressable, Text, View } from "react-native";

type ScreenHeaderProps = {
  title: string;
  onBack?: () => void;
};

export const ScreenHeader = ({ title, onBack }: ScreenHeaderProps) => {
  const theme = useTheme();
  const router = useRouter();
  const handleBack = onBack ?? (() => router.back());

  return (
    <View
      className="flex-row items-center gap-2 px-4 pb-4 pt-12"
      style={{
        backgroundColor: theme.surface,
        borderBottomColor: theme.border,
        borderBottomWidth: 1,
      }}
    >
      <Pressable
        onPress={handleBack}
        accessibilityLabel="Voltar"
        className="h-11 w-11 items-center justify-center rounded-full -ml-2"
      >
        <ChevronLeft size={24} color={theme.textPrimary} />
      </Pressable>
      <Text
        className="text-xl flex-1"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {title}
      </Text>
    </View>
  );
};
