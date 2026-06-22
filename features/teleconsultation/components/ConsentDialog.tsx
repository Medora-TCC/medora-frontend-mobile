import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";

type Props = {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
};

export const ConsentDialog = ({ visible, onAccept, onDecline }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("teleconsultation");

  const points = [
    t("consent.points.telemedicine"),
    t("consent.points.privacy"),
    t("consent.points.confidentiality"),
    t("consent.points.noPrescription"),
  ];

  return (
    <Dialog
      visible={visible}
      onClose={onDecline}
      title={t("consent.title")}
      footer={
        <View className="w-full gap-3">
          <Button title={t("consent.accept")} onPress={onAccept} />
          <Button title={t("consent.decline")} variant="outline" onPress={onDecline} />
        </View>
      }
    >
      <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
        <Text className="mb-4" style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 14 }}>
          {t("consent.intro")}
        </Text>

        <View className="gap-3">
          {points.map((point, index) => (
            <View key={index} className="flex-row gap-2">
              <Text style={{ color: theme.primary, fontFamily: fonts.body, fontSize: 14 }}>•</Text>
              <Text className="flex-1" style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 14 }}>
                {point}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Dialog>
  );
};
