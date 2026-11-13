import { useTheme } from "@/providers/ThemeProvider";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import * as ImagePicker from "expo-image-picker";
import { LucideIcon } from "lucide-react-native";
import Camera from "lucide-react-native/icons/camera";
import ImageIcon from "lucide-react-native/icons/image";
import Trash2 from "lucide-react-native/icons/trash";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, Text, View } from "react-native";

type PhotoUploadDialogProps = {
  visible: boolean;
  onClose: () => void;
  onPicked: (uri: string) => void;
  onRemove?: () => void;
  hasPhoto: boolean;
};

export const PhotoUploadDialog = ({
  visible,
  onClose,
  onPicked,
  onRemove,
  hasPhoto,
}: PhotoUploadDialogProps) => {
  const { t } = useTranslation("profile");

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("photoDialog.permissionDenied"), t("photoDialog.permissionLibrary"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      onPicked(result.assets[0].uri);
      onClose();
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("photoDialog.permissionDenied"), t("photoDialog.permissionCamera"));
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      onPicked(result.assets[0].uri);
      onClose();
    }
  };

  const handleRemove = () => {
    onRemove?.();
    onClose();
  };

  return (
    <Dialog visible={visible} onClose={onClose} title={t("photoDialog.title")}>
      <View className="gap-2">
        <PhotoOption
          Icon={ImageIcon}
          label={t("photoDialog.library")}
          onPress={pickFromLibrary}
        />
        <PhotoOption
          Icon={Camera}
          label={t("photoDialog.camera")}
          onPress={takePhoto}
        />
        {hasPhoto && onRemove && (
          <PhotoOption
            Icon={Trash2}
            label={t("photoDialog.remove")}
            onPress={handleRemove}
            danger
          />
        )}
        <PrivacyNote text={t("photoDialog.privacy")} />
      </View>
    </Dialog>
  );
};

type PhotoOptionProps = {
  Icon: LucideIcon;
  label: string;
  onPress: () => void;
  danger?: boolean;
};

const PhotoOption = ({ Icon, label, onPress, danger }: PhotoOptionProps) => {
  const theme = useTheme();
  const color = danger ? theme.danger : theme.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-lg border p-3"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <Icon size={20} color={color} />
      <Text
        className="text-base"
        style={{ color, fontFamily: fonts.bodySemiBold }}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const PrivacyNote = ({ text }: { text: string }) => {
  const theme = useTheme();

  return (
    <Text className="mt-1 text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
      {text}
    </Text>
  );
};
