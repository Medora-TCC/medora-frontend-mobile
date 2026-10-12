import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { Input } from "@/shared/components/Input";
import { PasswordToggle } from "@/shared/components/PasswordToggle";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { usePatient } from "../../state/PatientProvider";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "../components/ScreenHeader";
import { SettingsToggleRow } from "../components/SettingsToggleRow";

export const PrivacyScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("profile");
  const { resetPatient } = usePatient();

  const [marketing, setMarketing] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  const handleDownloadData = () => {
    // TODO: chamar API para exportar dados do usuário (LGPD)
    Alert.alert(t("privacy.download.alertTitle"), t("privacy.download.alertMessage"));
  };

  const closeDeleteDialog = () => {
    setDeleteOpen(false);
    setDeletePassword("");
    setShowDeletePassword(false);
  };

  const handleDeleteConfirm = () => {
    if (deletePassword.length === 0) return;
    // TODO: chamar API para excluir conta (enviar deletePassword)
    closeDeleteDialog();
    resetPatient();
    router.replace("/(auth)/register" as never);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("privacy.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <ProfileSectionCard title={t("privacy.consents.title")}>
          <SettingsToggleRow
            label={t("privacy.consents.marketing")}
            value={marketing}
            onValueChange={setMarketing}
          />
          <SettingsToggleRow
            label={t("privacy.consents.analytics")}
            value={analytics}
            onValueChange={setAnalytics}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("privacy.security.title")}>
          <DocumentRow
            label={t("privacy.security.recoveryCodes")}
            onPress={() => router.push("/(profile)/recovery-codes" as never)}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("privacy.documents.title")}>
          <DocumentRow
            label={t("privacy.documents.privacy")}
            onPress={() => router.push("/(policy)/privacy" as never)}
          />
          <DocumentRow
            label={t("privacy.documents.terms")}
            onPress={() => router.push("/(policy)/terms" as never)}
          />
        </ProfileSectionCard>

        <ProfileSectionCard title={t("privacy.actions.title")}>
          <Pressable onPress={handleDownloadData} className="py-1">
            <Text
              className="text-base"
              style={{ color: theme.primary, fontFamily: fonts.bodySemiBold }}
            >
              {t("privacy.actions.download")}
            </Text>
          </Pressable>
          <Pressable onPress={() => setDeleteOpen(true)} className="py-1">
            <Text
              className="text-base"
              style={{ color: theme.danger, fontFamily: fonts.bodySemiBold }}
            >
              {t("privacy.actions.delete")}
            </Text>
          </Pressable>
        </ProfileSectionCard>
      </ScrollView>

      <Dialog
        visible={deleteOpen}
        onClose={closeDeleteDialog}
        title={t("deleteDialog.title")}
        footer={
          <>
            <Button
              title={t("deleteDialog.cancel")}
              variant="secondary"
              onPress={closeDeleteDialog}
            />
            <Button
              title={t("deleteDialog.confirm")}
              onPress={handleDeleteConfirm}
            />
          </>
        }
      >
        <Text
          className="text-base"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("deleteDialog.message")}
        </Text>
        <View className="mt-3">
          <Input
            value={deletePassword}
            onChangeText={setDeletePassword}
            placeholder={t("deleteDialog.passwordPlaceholder")}
            secureTextEntry={!showDeletePassword}
            autoCapitalize="none"
            rightElement={
              <PasswordToggle
                isVisible={showDeletePassword}
                onToggle={() => setShowDeletePassword((v) => !v)}
              />
            }
          />
        </View>
      </Dialog>
    </View>
  );
};

type DocumentRowProps = {
  label: string;
  onPress: () => void;
};

const DocumentRow = ({ label, onPress }: DocumentRowProps) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between py-1"
      accessibilityLabel={label}
    >
      <Text
        className="text-base"
        style={{ color: theme.textPrimary, fontFamily: fonts.body }}
      >
        {label}
      </Text>
      <ChevronRight size={18} color={theme.textMuted} />
    </Pressable>
  );
};
