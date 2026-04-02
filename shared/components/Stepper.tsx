import { useTheme } from "@/app/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { Check } from "lucide-react-native";
import { Text, View } from "react-native";

type Step = { label: string; };

type StepperProps = { steps: Step[]; currentStep: number; };

export const Stepper = ({ steps, currentStep }: StepperProps) => {
  const theme = useTheme();

  return (
    <View className="flex-row items-center justify-between mb-6">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        let backgroundColor = theme.surface;
        let textColor = theme.textMuted;
        let borderWidth = 1;

        if (isCompleted) {
          backgroundColor = theme.success;
          borderWidth = 0;
        } else if (isActive) {
          backgroundColor = theme.primary;
          textColor = theme.textInverse;
          borderWidth = 0;
        }

        return (
          <View key={step.label} className="flex-1 flex-row items-center">
            
            <View className="items-center">
              <View
                className="w-6 h-6 rounded-full items-center justify-center"
                style={{
                  backgroundColor,
                  borderWidth,
                  borderColor: theme.border,
                }}
              >
                {isCompleted ? (
                  <Check size={14} color={theme.textInverse} />
                ) : (
                  <Text
                    style={{
                      color: textColor,
                      fontSize: 12,
                      fontFamily: fonts.body,
                    }}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>

              <Text
                className="mt-1 text-xs text-center"
                style={{
                  color: isActive ? theme.primary : theme.textMuted,
                  fontFamily: fonts.body,
                }}
              >
                {step.label}
              </Text>
            </View>

            {index < steps.length - 1 && (
              <View
                className="flex-1 h-[2px] mx-2"
                style={{
                  backgroundColor:
                    index < currentStep
                      ? theme.success
                      : theme.border,
                }}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};