import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useState } from "react";
import { Image, Text, View } from "react-native";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

type AvatarProps = {
  name: string;
  uri?: string;
  // fotos que exigem login (a do paciente) vão com o token
  headers?: Record<string, string>;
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

export const Avatar = ({ name, uri, headers, size = "md", bordered = false }: AvatarProps) => {
  const theme = useTheme();
  const { box, font } = sizeMap[size];
  // sem foto no servidor (404) ou sem rede, ficam as iniciais
  // guarda qual endereço falhou: trocar a foto (outro endereço) tenta carregar de novo
  const [failedUri, setFailedUri] = useState<string>();
  const failed = !!uri && failedUri === uri;

  const containerStyle = {
    width: box,
    height: box,
    borderRadius: box / 2,
    backgroundColor: theme.primarySubtle,
    borderWidth: bordered ? 2 : 0,
    borderColor: theme.surface,
  };

  if (uri && !failed) {
    return <Image source={{ uri, headers }} style={containerStyle} onError={() => setFailedUri(uri)} />;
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
