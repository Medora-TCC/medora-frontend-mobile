import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type Variant = "neutral" | "danger";

type Props = {
  icon: LucideIcon;
  onPress: () => void;
  variant?: Variant;
  active?: boolean;
  badgeCount?: number;
  accessibilityLabel: string;
};

export const CallButton = ({
  icon: Icon,
  onPress,
  variant = "neutral",
  active = true,
  badgeCount,
  accessibilityLabel,
}: Props) => {
  const isDanger = variant === "danger";

  const backgroundColor = isDanger
    ? darkTheme.danger
    : active
    ? darkTheme.surfaceRaised
    : darkTheme.dangerSubtle;

  const iconColor = isDanger
    ? darkTheme.textInverse
    : active
    ? darkTheme.textPrimary
    : darkTheme.danger;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      className="items-center justify-center"
      style={{
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor,
      }}
    >
      <Icon size={24} color={iconColor} strokeWidth={2} />

      {badgeCount !== undefined && badgeCount > 0 && (
        <View
          className="absolute items-center justify-center"
          style={{
            top: 2,
            right: 2,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: darkTheme.danger,
          }}
        >
          <Text
            style={{
              color: darkTheme.textInverse,
              fontFamily: fonts.bodySemiBold,
              fontSize: 12,
            }}
          >
            {badgeCount > 9 ? "9+" : badgeCount}
          </Text>
        </View>
      )}
    </Pressable>
  );
};
