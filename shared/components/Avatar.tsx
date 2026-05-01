import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Image, Text, View } from "react-native";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

type AvatarProps = {
  name: string;
  uri?: string;
  size?: AvatarSize;
  bordered?: boolean;
};

const sizeMap: Record<AvatarSize, { box: number; font: number }> = {
  xs: { box: 24, font: 10 },
  sm: { box: 32, font: 12 },
  md: { box: 40, font: 14 },
  lg: { box: 64, font: 22 },
  xl: { box: 96, font: 32 },
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const Avatar = ({ name, uri, size = "md", bordered = false }: AvatarProps) => {
  const theme = useTheme();
  const { box, font } = sizeMap[size];

  const containerStyle = {
    width: box,
    height: box,
    borderRadius: box / 2,
    backgroundColor: theme.primarySubtle,
    borderWidth: bordered ? 2 : 0,
    borderColor: theme.surface,
  };

  if (uri) {
    return <Image source={{ uri }} style={containerStyle} />;
  }

  return (
    <View className="items-center justify-center" style={containerStyle}>
      <Text
        style={{
          color: theme.primaryText,
          fontFamily: fonts.bodySemiBold,
          fontSize: font,
        }}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
};
