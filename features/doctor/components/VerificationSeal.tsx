import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import ShieldAlert from "lucide-react-native/icons/shield-alert";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { VerificationBadge } from "../types/doctor";
import { daysSince, formatVerificationDate } from "../utils/verification";

type VerificationSealProps = {
    badge: VerificationBadge | null;
    verificationDate: string | null;
    // menor no card da busca, maior no perfil
    size?: "sm" | "md";
};

// Selo do CRM/RQE com a data da última verificação, sempre absoluta e relativa.
// Suspenso não tem selo: só o aviso de que as credenciais não foram reconfirmadas.
export const VerificationSeal = ({ badge, verificationDate, size = "md" }: VerificationSealProps) => {
    const theme = useTheme();
    const { t, i18n } = useTranslation("doctor");

    if (!badge || !verificationDate) return null;

    const days = daysSince(verificationDate);
    const relative =
        days === 0
            ? t("verification.relative.today")
            : days === 1
              ? t("verification.relative.oneDay")
              : t("verification.relative.days", { count: days });
    const date = formatVerificationDate(verificationDate, i18n.language);
    const fontSize = size === "sm" ? 11 : 12;
    const iconSize = size === "sm" ? 13 : 15;

    if (badge === "Suspended") {
        const text = t("verification.suspended", { date, relative });

        return (
            <View className="flex-row items-start gap-1" accessible accessibilityLabel={text}>
                <ShieldAlert size={iconSize} color={theme.warningText} style={{ marginTop: 1 }} />
                <Text className="flex-1" style={{ color: theme.warningText, fontFamily: fonts.body, fontSize }}>
                    {text}
                </Text>
            </View>
        );
    }

    const verified = t("verification.verifiedOn", { date, relative });
    const pending = badge === "PendingReverification";

    return (
        <View
            accessible
            accessibilityLabel={pending ? `${verified}. ${t("verification.pendingReverification")}` : verified}
        >
            <View className="flex-row items-center gap-1">
                <BadgeCheck size={iconSize} color={theme.success} />
                <Text className="flex-shrink" style={{ color: theme.successText, fontFamily: fonts.bodySemiBold, fontSize }}>
                    {verified}
                </Text>
            </View>
            {pending && (
                <View className="mt-0.5 flex-row items-center gap-1">
                    <RefreshCw size={iconSize - 3} color={theme.textMuted} />
                    <Text style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: fontSize - 1 }}>
                        {t("verification.pendingReverification")}
                    </Text>
                </View>
            )}
        </View>
    );
};
