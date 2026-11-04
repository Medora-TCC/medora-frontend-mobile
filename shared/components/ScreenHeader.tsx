import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenHeaderProps = {
  title: string;
  // as abas da barra de baixo não têm para onde voltar
  showBack?: boolean;
  onBack?: () => void;
  trailing?: ReactNode;
};

// Cabeçalho único das telas: mesma altura em todas, logo abaixo da barra do celular
export const ScreenHeader = ({ title, showBack = true, onBack, trailing }: ScreenHeaderProps) => {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation("common");

  return (
    <View
      className="flex-row items-center gap-2 px-4 pb-3"
      style={{
        paddingTop: insets.top + 8,
        backgroundColor: theme.surface,
        borderBottomColor: theme.border,
        borderBottomWidth: 1,
      }}
    >
      {showBack && (
        <Pressable
          onPress={onBack ?? (() => router.back())}
          accessibilityRole="button"
          accessibilityLabel={t("a11y.back")}
          className="h-11 w-11 items-center justify-center rounded-full -ml-2"
        >
          <ChevronLeft size={24} color={theme.textPrimary} />
        </Pressable>
      )}

      <Text
        className="flex-1 text-xl"
        numberOfLines={1}
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {title}
      </Text>

      {trailing ?? <View className="h-11 w-11" />}
    </View>
  );
};
