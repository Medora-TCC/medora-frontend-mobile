import { Button } from "@/shared/components/Button";
import { FormField } from "@/shared/components/FormField";
import { Input } from "@/shared/components/Input";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { usePatient } from "../../state/PatientProvider";
import { ProfileSectionCard } from "../components/ProfileSectionCard";
import { ScreenHeader } from "../components/ScreenHeader";
import { useTheme } from "@/providers/ThemeProvider";

export const EditProfileScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("profile");
  const { patient, updatePatient } = usePatient();

  const [name, setName] = useState(patient.name);
  const [email, setEmail] = useState(patient.email);
  const [phone, setPhone] = useState(patient.phone);
  const [insurance, setInsurance] = useState(patient.insurance ?? "");
  const [street, setStreet] = useState(patient.address.street);
  const [neighborhood, setNeighborhood] = useState(patient.address.neighborhood);
  const [city, setCity] = useState(patient.address.city);
  const [state, setState] = useState(patient.address.state);

  const handleSave = () => {
    updatePatient({
      name,
      email,
      phone,
      insurance: insurance.trim() ? insurance : undefined,
      address: { street, neighborhood, city, state },
    });
    router.back();
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("edit.title")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <ProfileSectionCard title={t("profile.sections.personalData.title")}>
          <FormField label={t("edit.name")}>
            <Input value={name} onChangeText={setName} autoCapitalize="words" />
          </FormField>
          <FormField label={t("edit.email")}>
            <Input
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </FormField>
          <FormField label={t("profile.sections.personalData.phone")}>
            <Input value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </FormField>
          <FormField label={t("profile.sections.personalData.insurance")}>
            <Input value={insurance} onChangeText={setInsurance} />
          </FormField>
        </ProfileSectionCard>

        <ProfileSectionCard title={t("profile.sections.address.title")}>
          <FormField label={t("profile.sections.address.street")}>
            <Input value={street} onChangeText={setStreet} />
          </FormField>
          <FormField label={t("profile.sections.address.neighborhood")}>
            <Input value={neighborhood} onChangeText={setNeighborhood} />
          </FormField>
          <FormField label={t("profile.sections.address.city")}>
            <Input value={city} onChangeText={setCity} />
          </FormField>
          <FormField label={t("edit.state")}>
            <Input value={state} onChangeText={setState} autoCapitalize="characters" maxLength={2} />
          </FormField>
        </ProfileSectionCard>

        <View className="gap-3 mt-2">
          <Button title={t("edit.save")} onPress={handleSave} />
          <Button title={t("edit.cancel")} variant="secondary" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </View>
  );
};
