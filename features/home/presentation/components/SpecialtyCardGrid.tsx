import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useMemo, useState } from "react";
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, View } from "react-native";
import { SpecialtyCard } from "./SpecialtyCard";

export type SpecialtyItem = {
    key: string;
    title: string;
    icon: React.ReactNode | ((color: string) => React.ReactNode);
    onPress?: () => void;
};

type SpecialtyCardGridProps = {
    title?: string;
    items: SpecialtyItem[];
};

export const SpecialtyCardGrid = ({
    title = "Agende sua consulta",
    items,
}: SpecialtyCardGridProps) => {
    const theme = useTheme();
    const [activePage, setActivePage] = useState(0);
    const [gridWidth, setGridWidth] = useState(0);
    const pages = useMemo(() => {
        const chunked: SpecialtyItem[][] = [];

        for (let index = 0; index < items.length; index += 6) {
            chunked.push(items.slice(index, index + 6));
        }

        return chunked;
    }, [items]);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!gridWidth) {
            return;
        }

        const nextPage = Math.round(event.nativeEvent.contentOffset.x / gridWidth);
        const boundedPage = Math.min(Math.max(nextPage, 0), pages.length - 1);

        if (boundedPage !== activePage) {
            setActivePage(boundedPage);
        }
    };

    return (
        <View
            className="rounded-2xl border p-4"
            style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
            }}
        >
            <Text
                className="mb-4 text-center text-lg"
                style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
            >
                {title}
            </Text>

            <View onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}>
                <ScrollView
                    horizontal
                    pagingEnabled
                    bounces={false}
                    scrollEnabled={pages.length > 1}
                    showsHorizontalScrollIndicator={false}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                >
                    {pages.map((pageItems, pageIndex) => {
                        const rows: SpecialtyItem[][] = [];

                        for (let rowIndex = 0; rowIndex < pageItems.length; rowIndex += 3) {
                            rows.push(pageItems.slice(rowIndex, rowIndex + 3));
                        }

                        return (
                            <View
                                key={`page-${pageIndex}`}
                                className="gap-3"
                                style={{ width: gridWidth || undefined }}
                            >
                                {rows.map((row, rowIndex) => (
                                    <View key={`row-${pageIndex}-${rowIndex}`} className="flex-row gap-3">
                                        {row.map((item) => (
                                            <SpecialtyCard
                                                key={item.key}
                                                title={item.title}
                                                icon={item.icon}
                                                onPress={item.onPress}
                                                testID={`specialty-card-${item.key}`}
                                            />
                                        ))}

                                        {row.length < 3
                                            ? Array.from({ length: 3 - row.length }).map((_, fillerIndex) => (
                                                <View
                                                    key={`filler-${pageIndex}-${rowIndex}-${fillerIndex}`}
                                                    className="flex-1"
                                                />
                                            ))
                                            : null}
                                    </View>
                                ))}

                                {rows.length < 2
                                    ? Array.from({ length: 2 - rows.length }).map((_, fillerRowIndex) => (
                                        <View key={`empty-row-${pageIndex}-${fillerRowIndex}`} className="h-24" />
                                    ))
                                    : null}
                            </View>
                        );
                    })}
                </ScrollView>
            </View>

            <View className="mt-4 flex-row items-center justify-center gap-2">
                {pages.map((_, dotIndex) => (
                    <View
                        key={`dot-${dotIndex}`}
                        className="h-2 w-2 rounded-full"
                        style={{
                            backgroundColor: dotIndex === activePage ? theme.primary : theme.textMuted,
                        }}
                    />
                ))}
            </View>
        </View>
    );
};
