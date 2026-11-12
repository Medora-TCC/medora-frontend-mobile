import { useTheme } from "@/providers/ThemeProvider";
import { PhotoSource } from "@/features/profile/api/photo";
import { Avatar } from "@/shared/components/Avatar";
import { fonts } from "@/shared/theme/constants/fonts";
import Camera from "lucide-react-native/icons/camera";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

type ProfileHeroCardProps = {
  name: string;
  email: string;
  photo?: PhotoSource;
  memberSinceLabel: string;
  onChangePhoto?: () => void;
};

export const ProfileHeroCard = ({
  name,
  email,
  photo,
  memberSinceLabel,
  onChangePhoto,
}: ProfileHeroCardProps) => {
  const theme = useTheme();
  const { t } = useTranslation("common");

  return (
    <View
      className="flex-row items-center gap-4 rounded-xl border p-4 mb-3"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View>
        <Avatar name={name} uri={photo?.uri} headers={photo?.headers} size="xl" />
        {onChangePhoto && (
          <Pressable
            onPress={onChangePhoto}
            accessibilityLabel={t("a11y.changePhoto")}
            className="absolute -bottom-1 -right-1 h-9 w-9 items-center justify-center rounded-full border-2"
            style={{ backgroundColor: theme.primary, borderColor: theme.surface }}
          >
            <Camera size={16} color={theme.textInverse} />
          </Pressable>
        )}
      </View>

      <View className="flex-1">
        <Text
          className="text-lg"
          style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
          numberOfLines={1}
        >
          {name}
        </Text>
        <Text
          className="text-sm mt-0.5"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
          numberOfLines={1}
        >
          {email}
        </Text>
        <Text
          className="text-xs mt-1"
          style={{ color: theme.textMuted, fontFamily: fonts.body }}
        >
          {memberSinceLabel}
        </Text>
      </View>
    </View>
  );
};
