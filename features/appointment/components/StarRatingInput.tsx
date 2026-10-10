import { useTheme } from "@/providers/ThemeProvider";
import Star from "lucide-react-native/icons/star";
import { Pressable, View } from "react-native";

type StarRatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  size?: number;
};

export const StarRatingInput = ({ value, onChange, size = 32 }: StarRatingInputProps) => {
  const theme = useTheme();

  return (
    <View className="flex-row gap-2 justify-center">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;
        return (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            accessibilityLabel={`${n} estrela${n > 1 ? "s" : ""}`}
            className="p-1"
          >
            <Star
              size={size}
              color={filled ? theme.warning : theme.border}
              fill={filled ? theme.warning : "transparent"}
            />
          </Pressable>
        );
      })}
    </View>
  );
};
