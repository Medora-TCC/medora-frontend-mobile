import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import X from "lucide-react-native/icons/x";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";

type DialogProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
};

export const Dialog = ({ visible, onClose, title, children, footer }: DialogProps) => {
  const theme = useTheme();
  const { t } = useTranslation("common");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        className="flex-1 items-center justify-center px-4"
        style={{ backgroundColor: theme.overlayBackdrop }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full rounded-2xl p-6"
          style={{
            backgroundColor: theme.surface,
            maxWidth: 480,
            shadowColor: "#000",
            shadowOpacity: 0.15,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          <View className="flex-row items-start justify-between mb-4">
            <Text
              className="flex-1 text-xl pr-3"
              style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel={t("a11y.close")}
              className="h-11 w-11 items-center justify-center rounded-full -mr-2 -mt-2"
            >
              <X size={20} color={theme.textSecondary} />
            </Pressable>
          </View>

          <View>{children}</View>

          {footer && <View className="mt-6 flex-row justify-end gap-3">{footer}</View>}
        </Pressable>
      </Pressable>
    </Modal>
  );
};
