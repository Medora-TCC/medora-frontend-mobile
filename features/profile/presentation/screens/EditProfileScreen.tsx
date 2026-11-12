import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { maskPhone } from "@/shared/utils/masks";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { updateProfileErrorMessage } from "../../api/profile";
import { usePatient } from "../../state/PatientProvider";
import { Patient } from "../../types/patient";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { useTheme } from "@/providers/ThemeProvider";

const digits = (value: string) => value.replaceAll(/\D/g, "");

// fixo tem 10 dígitos com DDD, celular 11: mesma regra do servidor
const isValidPhone = (value: string) => /^\d{10,11}$/.test(digits(value));

export const EditProfileScreen = () => {
  const theme = useTheme();
  const { t } = useTranslation("profile");
  const { patient } = usePatient();

  if (!patient) {
    return (
      <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
        <ScreenHeader title={t("edit.title")} />
        <View className="flex-1 items-center justify-center">
          <Loading />
        </View>
      </View>
    );
  }

  return <EditProfileForm patient={patient} />;
};

const EditProfileForm = ({ patient }: { patient: Patient }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation("profile");
  const { updatePatient } = usePatient();

  const [name, setName] = useState(patient.name);
  const [socialName, setSocialName] = useState(patient.socialName ?? "");
  const [phone, setPhone] = useState(maskPhone(patient.phone));
  const [phone2, setPhone2] = useState(patient.phone2 ? maskPhone(patient.phone2) : "");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const nameError = submitted && !name.trim() ? t("edit.errors.name") : undefined;
  const phoneError = submitted && !isValidPhone(phone) ? t("edit.errors.phone") : undefined;
  const phone2Error = submitted && !!phone2 && !isValidPhone(phone2) ? t("edit.errors.phone") : undefined;

  const handleSave = async () => {
    setSubmitted(true);
    setError(undefined);

    if (!name.trim() || !isValidPhone(phone) || (!!phone2 && !isValidPhone(phone2))) return;

    setSaving(true);

    try {
      await updatePatient({
        name: name.trim(),
        socialName: socialName.trim() || undefined,
        phone: digits(phone),
        phone2: phone2 ? digits(phone2) : undefined,
      });
      router.back();
    } catch (e) {
      setError(updateProfileErrorMessage(e) ?? t("edit.errors.save"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("edit.title")} />

      <KeyboardScroll contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: insets.bottom + 32 }}>
        <ProfileSectionCard title={t("profile.sections.personalData.title")}>
          <FormField label={t("edit.name")} error={nameError} required>
            <Input value={name} onChangeText={setName} autoCapitalize="words" error={!!nameError} maxLength={200} />
          </FormField>
          <FormField label={t("edit.socialName")}>
            <Input value={socialName} onChangeText={setSocialName} autoCapitalize="words" maxLength={200} />
          </FormField>
          <FormField label={t("profile.sections.personalData.phone")} error={phoneError} required>
            <Input
              value={phone}
              onChangeText={(value) => setPhone(maskPhone(value))}
              keyboardType="phone-pad"
              error={!!phoneError}
            />
          </FormField>
          <FormField label={t("profile.sections.personalData.phone2")} error={phone2Error}>
            <Input
              value={phone2}
              onChangeText={(value) => setPhone2(maskPhone(value))}
              keyboardType="phone-pad"
              error={!!phone2Error}
            />
          </FormField>
          {/* e-mail e CPF identificam a conta: mudam pelo suporte, não pelo perfil */}
          <Text className="text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
            {t("edit.lockedFields")}
          </Text>
        </ProfileSectionCard>

        {!!error && (
          <Text
            accessibilityRole="alert"
            className="text-sm mb-3"
            style={{ color: theme.danger, fontFamily: fonts.body }}
          >
            {error}
          </Text>
        )}

        <View className="gap-3 mt-2">
          <Button title={t("edit.save")} onPress={handleSave} disabled={saving} loading={saving} />
          <Button title={t("edit.cancel")} variant="secondary" onPress={() => router.back()} disabled={saving} />
        </View>
      </KeyboardScroll>
    </View>
  );
};
