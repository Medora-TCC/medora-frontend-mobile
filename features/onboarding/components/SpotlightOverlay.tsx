import { useTheme } from "@/providers/ThemeProvider";
import { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { HighlightArea } from "../slides";

type Props = {
  area: HighlightArea;
  width: number;
  height: number;
  // só o slide visível anima, os outros ficam parados
  active: boolean;
};

const DIM = "rgba(15, 23, 42, 0.55)";

// escurece o print em volta da área e põe uma borda pulsando nela
export const SpotlightOverlay = ({ area, width, height, active }: Props) => {
  const theme = useTheme();
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!active) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  const top = area.top * height;
  const left = area.left * width;
  const w = area.width * width;
  const h = area.height * height;

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, width, height }}>
      {/* quatro faixas escuras em volta da área destacada */}
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: top, backgroundColor: DIM }} />
      <View style={{ position: "absolute", top: top + h, left: 0, right: 0, bottom: 0, backgroundColor: DIM }} />
      <View style={{ position: "absolute", top, left: 0, width: left, height: h, backgroundColor: DIM }} />
      <View style={{ position: "absolute", top, left: left + w, right: 0, height: h, backgroundColor: DIM }} />

      {/* brilho: borda larga e transparente que cresce e some */}
      <Animated.View
        style={{
          position: "absolute",
          top: top - 4,
          left: left - 4,
          width: w + 8,
          height: h + 8,
          borderRadius: 12,
          borderWidth: 6,
          borderColor: theme.primary,
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.55] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }],
        }}
      />
      {/* borda fixa de realce */}
      <View
        style={{
          position: "absolute",
          top,
          left,
          width: w,
          height: h,
          borderRadius: 10,
          borderWidth: 2,
          borderColor: theme.primary,
        }}
      />
    </View>
  );
};
