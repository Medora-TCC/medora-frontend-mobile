import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Checkbox } from "@/shared/components/Checkbox";
import { fonts } from "@/shared/theme/constants/fonts";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PHONE_RATIO, PhoneFrame } from "../components/PhoneFrame";
import { hideOnboarding, isOnboardingHidden } from "../hiddenPreference";
import { ONBOARDING_SLIDES, OnboardingSlide } from "../slides";

// carrossel mostrado logo depois do login ou do cadastro; quem abre o app já logado vai direto para o início
export const OnboardingScreen = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [index, setIndex] = useState(0);

  // só aparece depois de conferir se o paciente marcou "não mostrar mais" neste aparelho
  const [ready, setReady] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    let alive = true;
    isOnboardingHidden().then((hidden) => {
      if (!alive) return;
      if (hidden) router.replace("/home");
      else setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const isLast = index === ONBOARDING_SLIDES.length - 1;
  // altura real da área dos slides (entre o Pular e os pontos), medida na tela
  const [areaHeight, setAreaHeight] = useState(0);
  // espaço do título e da descrição: cresce com a fonte do sistema (limitada a 1.4x, a mesma dos textos)
  const textReserve = 125 * Math.min(fontScale, 1.4);
  // o celular ocupa o que sobra da altura, sem passar de 78% da largura nem de 380px (tablet)
  const frameWidth = Math.max(
    120,
    Math.min(width * 0.78, ((areaHeight || height * 0.6) - textReserve - 24) / PHONE_RATIO, 380)
  );

  const finish = async () => {
    if (dontShowAgain) await hideOnboarding();
    router.replace("/home");
  };

  const goTo = (next: number) => {
    listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    setIndex(next);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const current = Math.round(e.nativeEvent.contentOffset.x / width);
    if (current !== index && current >= 0 && current < ONBOARDING_SLIDES.length) setIndex(current);
  };

  if (!ready) return <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }} />;

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: theme.surfaceAlt, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}
    >
      <View className="flex-row justify-end px-4">
        {/* no último slide o Pular some, mas o espaço fica para o celular não mudar de tamanho */}
        <Pressable
          onPress={finish}
          disabled={isLast}
          accessibilityRole="button"
          accessibilityElementsHidden={isLast}
          importantForAccessibility={isLast ? "no-hide-descendants" : "auto"}
          hitSlop={12}
          className="px-2 py-2"
          style={{ opacity: isLast ? 0 : 1 }}
        >
          <Text maxFontSizeMultiplier={1.3} style={{ color: theme.textSecondary, fontFamily: fonts.bodySemiBold }}>
            {t("skip")}
          </Text>
        </Pressable>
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
        onLayout={(e) => setAreaHeight(e.nativeEvent.layout.height)}
        renderItem={({ item, index: i }) => (
          <View style={{ width, height: areaHeight || undefined }} className="items-center px-6">
            {/* o celular fica centralizado no espaço livre e o texto desce para perto dos pontos */}
            <View className="flex-1 items-center justify-center">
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
              style={{ color: theme.textSecondary, fontFamily: fonts.body, maxWidth: 360, minHeight: 48 * Math.min(fontScale, 1.4) }}
            >
              {t(`slides.${item.key}.description`)}
            </Text>
          </View>
        )}
      />

      <View className="flex-row justify-center gap-2 pt-4 pb-3" accessibilityLabel={t("progress", { current: index + 1, total: ONBOARDING_SLIDES.length })}>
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
        {/* só no último slide; nos outros o espaço fica reservado para o botão não mudar de lugar */}
        <View
          className="mb-3"
          style={{ opacity: isLast ? 1 : 0 }}
          pointerEvents={isLast ? "auto" : "none"}
          accessibilityElementsHidden={!isLast}
          importantForAccessibility={isLast ? "auto" : "no-hide-descendants"}
        >
          <Checkbox checked={dontShowAgain} onChange={setDontShowAgain}>
            {t("dontShowAgain")}
          </Checkbox>
        </View>
        <Button title={t(isLast ? "start" : "next")} onPress={() => (isLast ? finish() : goTo(index + 1))} />
      </View>
    </View>
  );
};
