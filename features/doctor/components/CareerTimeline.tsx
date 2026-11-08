import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";

export type CareerTimelineItem = {
  key: string;
  title: string;
  subtitle: string;
  meta: string;
  location?: string;
  description?: string;
  // aviso em destaque, ex.: "NÃO ESPECIALISTA"
  badge?: string;
};

type Props = {
  icon: LucideIcon;
  items: CareerTimelineItem[];
};

// lista de experiências ou formações: ícone à esquerda e divisória só entre os itens
export const CareerTimeline = ({ icon: Icon, items }: Props) => {
  const theme = useTheme();

  return (
    <View>
      {items.map((item, index) => (
        <View
          key={item.key}
          className="flex-row gap-3 py-3"
          style={index < items.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
        >
          <View
            className="h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: theme.primarySubtle }}
          >
            <Icon size={20} color={theme.primary} />
          </View>

          <View className="flex-1">
            <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold, fontSize: 15 }}>
              {item.title}
            </Text>
            <Text className="mt-0.5" style={{ color: theme.textPrimary, fontFamily: fonts.body, fontSize: 13 }}>
              {item.subtitle}
            </Text>
            <Text className="mt-0.5" style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 12 }}>
              {item.meta}
            </Text>
            {!!item.location && (
              <Text style={{ color: theme.textMuted, fontFamily: fonts.body, fontSize: 12 }}>{item.location}</Text>
            )}
            {!!item.badge && (
              <View
                className="mt-2 self-start rounded-full px-2 py-0.5"
                style={{ backgroundColor: theme.warningSubtle }}
              >
                <Text style={{ color: theme.warningText, fontFamily: fonts.bodySemiBold, fontSize: 11 }}>
                  {item.badge}
                </Text>
              </View>
            )}
            {!!item.description && (
              <Text className="mt-2" style={{ color: theme.textSecondary, fontFamily: fonts.body, fontSize: 13, lineHeight: 19 }}>
                {item.description}
              </Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
};
