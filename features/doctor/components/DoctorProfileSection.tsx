import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ReactNode } from "react";
import { Text, View } from "react-native";

type Props = {
  title: string;
  children: ReactNode;
};

// seção da folha do perfil: título e conteúdo, separada da anterior por uma linha
export const DoctorProfileSection = ({ title, children }: Props) => {
  const theme = useTheme();

  return (
    <View className="mx-4 py-4" style={{ borderTopWidth: 1, borderTopColor: theme.border }}>
      <Text className="text-base mb-3" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {title}
      </Text>
      {children}
    </View>
  );
};
