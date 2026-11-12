import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PHONE_RATIO, PhoneFrame } from "../components/PhoneFrame";
import { ONBOARDING_SLIDES, OnboardingSlide } from "../slides";

// carrossel mostrado logo depois do login ou do cadastro; quem abre o app já logado vai direto para o início
export const OnboardingScreen = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [index, setIndex] = useState(0);

  const isLast = index === ONBOARDING_SLIDES.length - 1;
  // a moldura usa no máximo metade da altura, para sobrar espaço para o texto com fonte grande
  const frameWidth = Math.min(width * 0.62, (height * 0.5) / PHONE_RATIO, 300);

  const finish = () => router.replace("/home");

  const goTo = (next: number) => {
    listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    setIndex(next);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const current = Math.round(e.nativeEvent.contentOffset.x / width);
    if (current !== index && current >= 0 && current < ONBOARDING_SLIDES.length) setIndex(current);
  };

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: theme.surfaceAlt, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}
    >
      <View className="flex-row justify-end px-4">
        {!isLast && (
          <Pressable onPress={finish} accessibilityRole="button" hitSlop={12} className="px-2 py-2">
            <Text maxFontSizeMultiplier={1.3} style={{ color: theme.textSecondary, fontFamily: fonts.bodySemiBold }}>
              {t("skip")}
            </Text>
          </Pressable>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item, index: i }) => (
          <View style={{ width }} className="flex-1 items-center px-6">
            <View className="mt-2 mb-6">
              <PhoneFrame image={item.image} highlight={item.highlight} width={frameWidth} active={i === index} />
            </View>
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              className="text-2xl text-center"
              style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
            >
              {t(`slides.${item.key}.title`)}
            </Text>
            <Text
              maxFontSizeMultiplier={1.4}
              className="mt-2 text-base text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body, maxWidth: 360 }}
            >
              {t(`slides.${item.key}.description`)}
            </Text>
          </View>
        )}
      />

      <View className="flex-row justify-center gap-2 py-4" accessibilityLabel={t("progress", { current: index + 1, total: ONBOARDING_SLIDES.length })}>
        {ONBOARDING_SLIDES.map((s, i) => (
          <View
            key={s.key}
            style={{
              width: i === index ? 22 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === index ? theme.primary : theme.border,
            }}
          />
        ))}
      </View>

      <View className="px-6">
        <Button title={t(isLast ? "start" : "next")} onPress={() => (isLast ? finish() : goTo(index + 1))} />
      </View>
    </View>
  );
};
