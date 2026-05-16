import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type ProfileSectionCardProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
};

export const ProfileSectionCard = ({
  title,
  actionLabel,
  onAction,
  children,
}: ProfileSectionCardProps) => {
  const theme = useTheme();

  return (
    <View
      className="rounded-xl border p-4 mb-3"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="flex-row items-center justify-between mb-3">
        <Text
          className="text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
        >
          {title}
        </Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text
              className="text-sm"
              style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}
            >
              {actionLabel}
            </Text>
          </Pressable>
        )}
      </View>
      <View className="gap-3">{children}</View>
    </View>
  );
};
