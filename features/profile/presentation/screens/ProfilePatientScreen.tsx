import { useAuth } from "@/features/auth/hooks/useAuth";
import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { Loading } from "@/shared/components/Loading";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { fonts } from "@/shared/theme/constants/fonts";
import { maskCPF, maskPhone } from "@/shared/utils/masks";
import { useRouter } from "expo-router";
import HelpCircle from "lucide-react-native/icons/circle-question-mark";
import CreditCard from "lucide-react-native/icons/credit-card";
import Lock from "lucide-react-native/icons/lock";
import LogOut from "lucide-react-native/icons/log-out";
import Settings from "lucide-react-native/icons/settings";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { updateProfileErrorMessage } from "../../api/profile";
import { usePatient } from "../../state/PatientProvider";
import { MenuRow } from "../components/MenuRow";
import { PhotoUploadDialog } from "../components/PhotoUploadDialog";
import { ProfileField } from "../components/ProfileField";
import { ProfileHeroCard } from "../components/ProfileHeroCard";
import { ProfileSectionCard } from "../components/ProfileSectionCard";


export const ProfilePatientScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("profile");
  const { patient, status, reload, photo, setPhoto, resetPatient } = usePatient();
  const { signOut } = useAuth();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleEdit = () => router.push("/(profile)/edit");

  const savePhoto = async (uri: string | undefined) => {
    try {
      if (__DEV__) console.log("[foto]", uri ? "enviando" : "removendo");
      await setPhoto(uri);
      if (__DEV__) console.log("[foto] salva");
    } catch (error) {
      if (__DEV__) console.warn("[foto] falha ao salvar", error);
      // recusa do servidor (formato, tamanho) vem com o motivo; o resto costuma ser rede
      Alert.alert(t("photoDialog.errorTitle"), updateProfileErrorMessage(error) ?? t("photoDialog.errorMessage"));
    }
  };

  const handleLogoutConfirm = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await signOut();
    } finally {
      setIsLoggingOut(false);
      setLogoutOpen(false);
      resetPatient();
      router.replace("/(auth)/login");
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("profile.title")} showBack={false} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {patient ? (
          <>
            <ProfileHeroCard
              name={patient.socialName ?? patient.name}
              email={patient.email}
              photo={photo}
              memberSinceLabel={t("profile.memberSince", { date: patient.memberSince })}
              onChangePhoto={() => setPhotoOpen(true)}
            />

            <ProfileSectionCard
              title={t("profile.sections.personalData.title")}
              actionLabel={t("profile.edit")}
              onAction={handleEdit}
            >
              {!!patient.cpf && (
                <ProfileField
                  label={t("profile.sections.personalData.cpf")}
                  value={maskCPF(patient.cpf)}
                />
              )}
              <ProfileField
                label={t("profile.sections.personalData.birthDate")}
                value={patient.birthDate}
              />
              <ProfileField
                label={t("profile.sections.personalData.phone")}
                value={maskPhone(patient.phone)}
              />
              {!!patient.phone2 && (
                <ProfileField
                  label={t("profile.sections.personalData.phone2")}
                  value={maskPhone(patient.phone2)}
                />
              )}
            </ProfileSectionCard>
          </>
        ) : status === "error" ? (
          <View className="items-center justify-center py-10">
            <Text
              className="text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t("profile.loadError")}
            </Text>
            <Pressable onPress={reload} className="mt-2 py-2">
              <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                {t("profile.retry")}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="items-center justify-center py-10">
            <Loading />
          </View>
        )}

        <View className="gap-3 mt-2">
          <MenuRow
            icon={<Lock size={20} color={theme.textSecondary} />}
            label={t("profile.menu.privacy")}
            onPress={() => router.push("/(profile)/privacy")}
          />
          <MenuRow
            icon={<Settings size={20} color={theme.textSecondary} />}
            label={t("profile.menu.settings")}
            onPress={() => router.push("/(profile)/settings")}
          />
          <MenuRow
            icon={<HelpCircle size={20} color={theme.textSecondary} />}
            label={t("profile.menu.support")}
            onPress={() => router.push("/(profile)/support")}
          />
          <MenuRow
            icon={<CreditCard size={20} color={theme.textSecondary} />}
            label={t("profile.menu.payments")}
            onPress={() => router.push("/(profile)/payments")}
          />
        </View>

        <Pressable
          onPress={() => setLogoutOpen(true)}
          accessibilityLabel={t("profile.logout")}
          className="flex-row items-center justify-center gap-2 mt-4 py-3"
        >
          <LogOut size={18} color={theme.danger} />
          <Text
            className="text-base"
            style={{ color: theme.danger, fontFamily: fonts.bodySemiBold }}
          >
            {t("profile.logout")}
          </Text>
        </Pressable>
      </ScrollView>

      <View className="px-4 pb-4 pt-4" style={{ paddingBottom: 8 }}>
        <HomeBottomNav activeKey="profile" />
      </View>

      <PhotoUploadDialog
        visible={photoOpen}
        onClose={() => setPhotoOpen(false)}
        onPicked={(uri) => savePhoto(uri)}
        onRemove={() => savePhoto(undefined)}
        hasPhoto={!!patient?.hasPhoto}
      />

      <Dialog
        visible={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t("logoutDialog.title")}
        footer={
          <>
            {/* enviando: só o botão principal (com o carregando) fica, senão ele cresce e empurra o outro para fora */}
            {!isLoggingOut && (
              <Button
                title={t("logoutDialog.cancel")}
                variant="secondary"
                onPress={() => setLogoutOpen(false)}
              />
            )}
            <Button
              title={t("logoutDialog.confirm")}
              onPress={handleLogoutConfirm}
              disabled={isLoggingOut} loading={isLoggingOut}
            />
          </>
        }
      >
        <Text
          className="text-base"
          style={{ color: theme.textSecondary, fontFamily: fonts.body }}
        >
          {t("logoutDialog.message")}
        </Text>
      </Dialog>
    </View>
  );
};
