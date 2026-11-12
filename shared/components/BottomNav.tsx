import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { withBlur } from "@/shared/utils/blurOnPress";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type BottomNavItem = {
    key: string;
    label: string;
    onPress: () => void;
    icon: React.ReactNode | ((color: string) => React.ReactNode);
    testID?: string;
};

type BottomNavProps = {
    items: BottomNavItem[];
    activeKey: string;
};

export const BottomNav = ({ items, activeKey }: BottomNavProps) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const displayedItems = items.slice(0, 5);

    return (
        <View
            className="flex-row items-center justify-around rounded-2xl border px-2"
            style={{
                minHeight: 64 + insets.bottom,
                paddingTop: 8,
                paddingBottom: Math.max(insets.bottom, 8),
                backgroundColor: theme.surface,
                borderColor: theme.border,
            }}
        >
            {displayedItems.map((item) => {
                const isActive = item.key === activeKey;
                const contentColor = isActive ? theme.primary : theme.textMuted;

                return (
                    <Pressable
                        key={item.key}
                        testID={item.testID}
                        onPress={withBlur(item.onPress)}
                        className="flex-1 min-h-11 items-center justify-center rounded-xl px-1 py-2"
                        style={{
                            backgroundColor: isActive ? theme.primarySubtle : "transparent",
                        }}
                    >
                        {typeof item.icon === "function" ? item.icon(contentColor) : item.icon}

                        {/* com a fonte do sistema grande o rótulo quebrava em duas linhas e desalinhava os ícones:
                            fica numa linha só, cresce até 1,3x e encolhe para caber no espaço do item */}
                        <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.7}
                            maxFontSizeMultiplier={1.3}
                            className="mt-1 text-sm"
                            style={{
                                color: contentColor,
                                fontFamily: isActive ? fonts.bodySemiBold : fonts.body,
                            }}
                        >
                            {item.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
};
