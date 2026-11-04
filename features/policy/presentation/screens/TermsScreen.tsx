import { useRouter } from "expo-router";
import FileText from "lucide-react-native/icons/file-text";
import { useTranslation } from "react-i18next";

import { PolicyDocument } from "../components/PolicyDocument";

export const TermsScreen = () => {
  const { t } = useTranslation("terms");
  const router = useRouter();

  return (
    <PolicyDocument
      title={t("title")}
      icon={FileText}
      lastUpdated={t("lastUpdated")}
      translationNotice={t("translationNotice", { defaultValue: "" })}
      sections={t("sections", { returnObjects: true }) as never}
      onLinkPress={() => router.push("/privacy")}
    />
  );
};
