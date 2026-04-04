import { useTheme } from "@/app/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Pressable, Text } from "react-native";

type Props = {
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
};

export const SocialButton = ({ title, icon, onPress }: Props) => {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-center gap-2 h-10 rounded-lg border flex-1"
      style={{ borderColor: theme.border, backgroundColor: theme.surface }}
    >
      {icon}
      <Text
        className="text-sm"
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      >
        {title}
      </Text>
    </Pressable>
  );
};