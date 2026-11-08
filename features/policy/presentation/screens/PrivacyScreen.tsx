import ShieldCheck from "lucide-react-native/icons/shield-check";
import { useTranslation } from "react-i18next";

import { PolicyDocument } from "../components/PolicyDocument";

export const PrivacyScreen = () => {
  const { t } = useTranslation("privacyPolicy");

  return (
    <PolicyDocument
      title={t("title")}
      icon={ShieldCheck}
      translationNotice={t("translationNotice", { defaultValue: "" })}
      sections={t("sections", { returnObjects: true }) as never}
    />
  );
};
