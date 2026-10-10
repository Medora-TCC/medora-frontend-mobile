import { useTheme } from "@/providers/ThemeProvider";
import { Input } from "@/shared/components/Input";
import Search from "lucide-react-native/icons/search";
import { TextInputProps } from "react-native";

type HomeSearchBarProps = {
    value: string;
    onChangeText: (value: string) => void;
} & Omit<TextInputProps, "value" | "onChangeText">;

export const HomeSearchBar = ({
    value,
    onChangeText,
    placeholder = "Buscar especialidade",
    ...props
}: HomeSearchBarProps) => {
    const theme = useTheme();

    return (
        <Input
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            leftElement={<Search size={20} color={theme.primary} />}
            {...props}
        />
    );
};
