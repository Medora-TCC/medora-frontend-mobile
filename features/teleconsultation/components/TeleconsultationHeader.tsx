import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type Props = {
  doctorName: string;
  specialty: string;
  inCall: boolean;
  reconnecting?: boolean;
};

export const TeleconsultationHeader = ({ doctorName, specialty, inCall, reconnecting = false }: Props) => {
  const { t } = useTranslation("teleconsultation");

  return (
    <View className="flex-row items-start justify-between px-4 pt-2">
      <View className="flex-1 pr-3">
        <Text
          numberOfLines={1}
          style={{
            color: darkTheme.textPrimary,
            fontFamily: fonts.headingSemiBold,
            fontSize: 16,
          }}
        >
          {doctorName}
        </Text>
        <Text
          numberOfLines={1}
          className="mt-0.5"
          style={{
            color: darkTheme.textSecondary,
            fontFamily: fonts.body,
            fontSize: 14,
          }}
        >
          {specialty}
        </Text>
      </View>

      {(inCall || reconnecting) && (
        <View
          className="px-2 py-1 rounded-sm"
          style={{ backgroundColor: reconnecting ? darkTheme.warningSubtle : darkTheme.successSubtle }}
        >
          <Text
            style={{
              color: reconnecting ? darkTheme.warningText : darkTheme.successText,
              fontFamily: fonts.bodySemiBold,
              fontSize: 12,
            }}
          >
            {t(reconnecting ? "status.reconnecting" : "status.inCall")}
          </Text>
        </View>
      )}
    </View>
  );
};
