import { useTheme } from "@/app/providers/ThemeProvider";
import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

export const LoadingDots = ({ size = 6, gap = 4, count = 3 }: { size?: number; gap?: number; count?: number; }) => {
  const theme = useTheme();

  const animations = useRef(Array.from({ length: count }, () => new Animated.Value(0))).current;

  useEffect(() => {
    const createAnimation = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );

    const loops = animations.map((anim, index) => createAnimation(anim, index * 150));

    loops.forEach(loop => loop.start());

    return () => {
      loops.forEach(loop => loop.stop());
    };
  }, []);

  return (
    <View style={{ flexDirection: "row", gap }}>
      {animations.map((anim, index) => {
        const opacity = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.3, 1],
        });

        const scale = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.4],
        });

        return (
          <Animated.View
            key={index}
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: theme.primary,
              opacity,
              transform: [{ scale }],
            }}
          />
        );
      })}
    </View>
  );
};