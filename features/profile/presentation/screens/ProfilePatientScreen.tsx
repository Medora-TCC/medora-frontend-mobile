import { HomeBottomNav } from "@/features/home/presentation/components/HomeBottomNav";
import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useRouter } from "expo-router";
import { Bell, CreditCard, HelpCircle, Lock, LogOut, Settings } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { usePatient } from "../../state/PatientProvider";
import { MenuRow } from "../components/MenuRow";
import { PhotoUploadDialog } from "../components/PhotoUploadDialog";
import { ProfileField } from "../components/ProfileField";
import { ProfileHeroCard } from "../components/ProfileHeroCard";
import { ProfileSectionCard } from "../components/ProfileSectionCard";

const noop = (label: string) => () => console.log(`AINDA NÃO FOI IMPLEMENTADO. LEMBRAR DE IMPLEMENTAR: ${label}`);

export const ProfilePatientScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("profile");
  const { patient, setPhoto, resetPatient } = usePatient();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const handleEdit = () => router.push("/(profile)/edit");

  const handleLogoutConfirm = () => {
    setLogoutOpen(false);
    resetPatient();
    router.replace("/(auth)/register");
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <View
        className="px-4 pb-4 pt-12"
        style={{
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: 1,
        }}
      >
        <Text
          className="text-2xl"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("profile.title")}
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <ProfileHeroCard
          name={patient.name}
          email={patient.email}
          avatarUri={patient.avatarUri}
          memberSinceLabel={t("profile.memberSince", { date: patient.memberSince })}
          onChangePhoto={() => setPhotoOpen(true)}
        />

        <ProfileSectionCard
          title={t("profile.sections.personalData.title")}
          actionLabel={t("profile.edit")}
          onAction={handleEdit}
        >
          <ProfileField
            label={t("profile.sections.personalData.cpf")}
            value={patient.cpf}
          />
          <ProfileField
            label={t("profile.sections.personalData.birthDate")}
            value={patient.birthDate}
          />
          <ProfileField
            label={t("profile.sections.personalData.phone")}
            value={patient.phone}
          />
          {!!patient.insurance && (
            <ProfileField
              label={t("profile.sections.personalData.insurance")}
              value={patient.insurance}
            />
          )}
        </ProfileSectionCard>

        <ProfileSectionCard
          title={t("profile.sections.address.title")}
          actionLabel={t("profile.edit")}
          onAction={handleEdit}
        >
          <ProfileField
            label={t("profile.sections.address.street")}
            value={patient.address.street}
          />
          <ProfileField
            label={t("profile.sections.address.city")}
            value={`${patient.address.neighborhood} — ${patient.address.city}/${patient.address.state}`}
          />
        </ProfileSectionCard>

        <View className="gap-3 mt-2">
          <MenuRow
            icon={<Bell size={20} color={theme.textSecondary} />}
            label={t("profile.menu.notifications")}
            onPress={noop("notifications")}
          />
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
        onPicked={setPhoto}
        onRemove={() => setPhoto(undefined)}
        hasPhoto={!!patient.avatarUri}
      />

      <Dialog
        visible={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t("logoutDialog.title")}
        footer={
          <>
            <Button
              title={t("logoutDialog.cancel")}
              variant="secondary"
              onPress={() => setLogoutOpen(false)}
            />
            <Button title={t("logoutDialog.confirm")} onPress={handleLogoutConfirm} />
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
