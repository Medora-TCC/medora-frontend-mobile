import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { withBlur } from "@/shared/utils/blurOnPress";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type MenuRowProps = {
  icon: ReactNode;
  label: string;
  onPress: () => void;
  trailing?: ReactNode;
  showChevron?: boolean;
};

export const MenuRow = ({
  icon,
  label,
  onPress,
  trailing,
  showChevron = true,
}: MenuRowProps) => {
  const theme = useTheme();

  return (
    <Pressable
      onPress={withBlur(onPress)}
      className="flex-row items-center gap-3 rounded-xl border p-4"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="w-6 items-center">{icon}</View>
      <Text
        className="flex-1 text-base"
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      {trailing}
      {showChevron && <ChevronRight size={20} color={theme.textMuted} />}
    </Pressable>
  );
};
