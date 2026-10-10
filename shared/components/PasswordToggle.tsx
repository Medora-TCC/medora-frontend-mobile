import { useTheme } from "@/providers/ThemeProvider";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

 export const PasswordToggle = ({ isVisible, onToggle }: { isVisible: boolean; onToggle: () => void; }) => {
    const theme = useTheme();
    const { t } = useTranslation("common");

    return (
        <Pressable
            onPress={onToggle}
            accessibilityRole="button"
            accessibilityLabel={t("a11y.togglePasswordVisibility")}
        >
            {isVisible ? (
                <EyeOff size={20} color={theme.textMuted} />
            ) : (
                <Eye size={20} color={theme.textMuted} />
            )}
        </Pressable>
    )
 }