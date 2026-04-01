import { useTheme } from "@/app/providers/ThemeProvider";
import { Eye, EyeOff } from "lucide-react-native";
import { Pressable } from "react-native";

 export const PasswordToggle = ({ isVisible, onToggle }: { isVisible: boolean; onToggle: () => void; }) => {
    const theme = useTheme();

    return (
        <Pressable onPress={onToggle}>
            {isVisible ? (
                <EyeOff size={20} color={theme.textMuted} />
            ) : (
                <Eye size={20} color={theme.textMuted} />
            )}
        </Pressable>
    )
 }