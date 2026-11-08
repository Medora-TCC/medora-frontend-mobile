import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import Plus from "lucide-react-native/icons/plus";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { SpecialtyItem } from "../../types/SpecialtyItem";
import { SpecialtyCard } from "./SpecialtyCard";

// Até 3 páginas, todas cheias; o último lugar vira o card "Mais especialidades"
const MAX_PAGES = 3;

type SpecialtyCardGridProps = {
    title?: string;
    items: SpecialtyItem[];
    onSeeAll?: () => void;
};

export const SpecialtyCardGrid = ({
    title,
    items,
    onSeeAll,
}: SpecialtyCardGridProps) => {
    const theme = useTheme();
    const { t } = useTranslation("common");
    const [activePage, setActivePage] = useState(0);
    const [gridWidth, setGridWidth] = useState(0);
    const { width: windowWidth, fontScale } = useWindowDimensions();
    // A rolagem vai até a borda do card (-mx-4) e cada página devolve o respiro com px-4,
    // assim as páginas não ficam coladas enquanto arrasta
    const pageWidth = gridWidth || Math.max(windowWidth - 32, 0);
    const columns = pageWidth - 32 < 300 || fontScale >= 1.3 ? 2 : 3;
    const itemsPerPage = columns * 2;

    const pages = useMemo(() => {
        // Só páginas completas: 14 especialidades viram 2 páginas (11 + "Mais"), não 6 + 6 + 2
        const fullPages = Math.min(MAX_PAGES, Math.floor(items.length / itemsPerPage));
        const limit = fullPages * itemsPerPage;
        const visible: SpecialtyItem[] =
            onSeeAll === undefined || items.length <= itemsPerPage || items.length === limit
                ? items
                : [
                    ...items.slice(0, limit - 1),
                    {
                        key: "more",
                        title: t("home.moreSpecialties"),
                        icon: (color: string) => <Plus size={20} color={color} />,
                        onPress: onSeeAll,
                    },
                ];
        const chunked: SpecialtyItem[][] = [];

        for (let index = 0; index < visible.length; index += itemsPerPage) {
            chunked.push(visible.slice(index, index + itemsPerPage));
        }

        return chunked;
    }, [items, itemsPerPage, onSeeAll, t]);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!gridWidth) {
            return;
        }

        const nextPage = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
        const boundedPage = Math.min(Math.max(nextPage, 0), pages.length - 1);

        if (boundedPage !== activePage) {
            setActivePage(boundedPage);
        }
    };

    if (items.length === 0) {
        return null;
    }

    return (
        <View
            className="rounded-2xl border p-4"
            style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
            }}
        >
            <Text
                accessibilityRole="header"
                className="mb-4 text-center text-lg"
                style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}
            >
                {title ?? t("home.bookTitle")}
            </Text>

            <ScrollView
                horizontal
                pagingEnabled
                bounces={false}
                scrollEnabled={pages.length > 1}
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                // a página tem a largura medida da própria rolagem, senão o pagingEnabled para no meio
                onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
                className="-mx-4"
            >
                {pages.map((pageItems, pageIndex) => {
                    const rows: SpecialtyItem[][] = [];

                    for (let rowIndex = 0; rowIndex < pageItems.length; rowIndex += columns) {
                        rows.push(pageItems.slice(rowIndex, rowIndex + columns));
                    }

                    return (
                        <View
                            key={`page-${pageIndex}`}
                            className="gap-3 px-4"
                            style={{ width: pageWidth || undefined }}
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

                                    {row.length < columns
                                        ? Array.from({ length: columns - row.length }).map((_, fillerIndex) => (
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
