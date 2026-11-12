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

  // folga em volta da área: a borda fica por fora do componente e não corta texto nem cantos
  const PAD = 5;
  const BORDER = 2;
  // raio de dentro da borda azul (12 - 2), igual ao do buraco
  const HOLE_RADIUS = 10;
  // espessura da camada escura: maior que a tela, para cobrir tudo em volta do buraco
  const SHADE = Math.max(width, height);
  const top = Math.max(0, area.top * height - PAD);
  const left = Math.max(BORDER, area.left * width - PAD);
  const w = Math.min(width - BORDER - left, area.width * width + PAD * 2);
  const h = Math.min(height - top, area.height * height + PAD * 2);

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, width, height, overflow: "hidden" }}>
      {/* uma camada escura só, feita de uma borda bem grossa: o buraco no meio fica com os cantos
          arredondados no mesmo raio da borda azul, sem pontas claras sobrando nos cantos */}
      <View
        style={{
          position: "absolute",
          top: top - SHADE,
          left: left - SHADE,
          width: w + SHADE * 2,
          height: h + SHADE * 2,
          borderWidth: SHADE,
          borderColor: DIM,
          borderRadius: SHADE + HOLE_RADIUS,
        }}
      />

      {/* brilho: borda larga e transparente que cresce e some */}
      <Animated.View
        style={{
          position: "absolute",
          top: top - BORDER - 4,
          left: left - BORDER - 4,
          width: w + (BORDER + 4) * 2,
          height: h + (BORDER + 4) * 2,
          borderRadius: 16,
          borderWidth: 4,
          borderColor: theme.primary,
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.55] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }],
        }}
      />
      {/* borda fixa de realce */}
      <View
        style={{
          position: "absolute",
          top: top - BORDER,
          left: left - BORDER,
          width: w + BORDER * 2,
          height: h + BORDER * 2,
          borderRadius: 12,
          borderWidth: BORDER,
          borderColor: theme.primary,
        }}
      />
    </View>
  );
};
