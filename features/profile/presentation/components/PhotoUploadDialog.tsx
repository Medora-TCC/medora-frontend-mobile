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

  // No Android a galeria e a câmera abrem por cima do app; com o diálogo (um Modal) ainda aberto, a foto
  // escolhida pode se perder na volta. Por isso o diálogo fecha antes, e qualquer falha vira aviso na tela.
  const pick = async (source: "library" | "camera") => {
    onClose();
    await new Promise((resolve) => setTimeout(resolve, 350));

    try {
      const perm =
        source === "library"
          ? await ImagePicker.requestMediaLibraryPermissionsAsync()
          : await ImagePicker.requestCameraPermissionsAsync();

      if (!perm.granted) {
        Alert.alert(
          t("photoDialog.permissionDenied"),
          t(source === "library" ? "photoDialog.permissionLibrary" : "photoDialog.permissionCamera"),
        );
        return;
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      };
      const result =
        source === "library"
          ? await ImagePicker.launchImageLibraryAsync(options)
          : await ImagePicker.launchCameraAsync(options);

      if (__DEV__) console.log("[foto] seletor", source, result.canceled ? "cancelado" : "escolheu");
      if (!result.canceled && result.assets[0]) onPicked(result.assets[0].uri);
    } catch (error) {
      if (__DEV__) console.warn("[foto] falha ao abrir o seletor", error);
      Alert.alert(t("photoDialog.errorTitle"), t("photoDialog.errorMessage"));
    }
  };

  const pickFromLibrary = () => pick("library");
  const takePhoto = () => pick("camera");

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
