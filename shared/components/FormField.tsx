import { useTheme } from "@/app/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";

type FormFieldProps = {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
};

export const FormField = ({
  label,
  children,
  error,
  required = false,
}: FormFieldProps) => {
  const theme = useTheme();

  return (
    <View className="mb-4">
      <Text
        className="mb-1 text-sm"
        style={{
          color: theme.textSecondary,
          fontFamily: fonts.body,
        }}
      >
        {label}
        {required && (<Text style={{ color: theme.danger }}> *</Text>)}
      </Text>

      {children}

      {error && (
        <Text
          className="mt-1 text-xs"
          style={{
            color: theme.dangerText,
            fontFamily: fonts.body,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
};