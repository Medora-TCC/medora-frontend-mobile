import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { ReactNode } from "react";
import { Text, View } from "react-native";

type Props = {
  title: string;
  children: ReactNode;
};

// bloco do perfil em largura total, separado dos outros por uma faixa de fundo (como no LinkedIn)
export const DoctorProfileSection = ({ title, children }: Props) => {
  const theme = useTheme();

  return (
    <View className="px-4 py-5 mb-2" style={{ backgroundColor: theme.surface }}>
      <Text className="text-lg mb-3" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
        {title}
      </Text>
      {children}
    </View>
  );
};
