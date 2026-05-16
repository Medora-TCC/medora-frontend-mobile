import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ReactNode } from "react";
import { Text, View } from "react-native";

type ProfileFieldProps = {
  label: string;
  value?: string;
  children?: ReactNode;
};

export const ProfileField = ({ label, value, children }: ProfileFieldProps) => {
  const theme = useTheme();

  return (
    <View>
      <Text
        className="text-xs mb-1"
        style={{ color: theme.textMuted, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      {children ?? (
        <Text
          className="text-base"
          style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
        >
          {value}
        </Text>
      )}
    </View>
  );
};
