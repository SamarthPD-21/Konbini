import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { K } from '@/constants/konbini';

const native = Platform.OS !== 'web';

type Petal = {
  left: `${number}%`;
  size: number;
  duration: number;
  delay: number;
  sway: number;
};

const PETALS: Petal[] = [
  { left: '8%', size: 9, duration: 6200, delay: 0, sway: 18 },
  { left: '24%', size: 7, duration: 7400, delay: 1800, sway: -14 },
  { left: '41%', size: 10, duration: 5600, delay: 900, sway: 22 },
  { left: '58%', size: 8, duration: 6800, delay: 2600, sway: -20 },
  { left: '74%', size: 9, duration: 6000, delay: 400, sway: 16 },
  { left: '90%', size: 7, duration: 7800, delay: 3200, sway: -12 },
];

type SakuraPetalsProps = {
  // How far (px) each petal falls before looping.
  fall?: number;
};

// Cherry blossom petals drifting down behind the shop sign.
export default function SakuraPetals({ fall = 220 }: SakuraPetalsProps) {
  const [values] = useState(() => PETALS.map(() => new Animated.Value(0)));

  useEffect(() => {
    const loops = values.map((value, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(PETALS[i].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: PETALS[i].duration,
            easing: Easing.linear,
            useNativeDriver: native,
          }),
        ]),
      ),
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [values]);

  return (
    <View style={styles.layer} pointerEvents="none">
      {PETALS.map((petal, i) => {
        const v = values[i];
        const style = {
          left: petal.left,
          width: petal.size,
          height: petal.size * 1.3,
          opacity: v.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 0.9, 0.9, 0] }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-20, fall] }) },
            {
              translateX: v.interpolate({
                inputRange: [0, 0.25, 0.5, 0.75, 1],
                outputRange: [0, petal.sway, 0, -petal.sway, 0],
              }),
            },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
          ],
        };
        return <Animated.View key={petal.left} style={[styles.petal, style]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  petal: {
    position: 'absolute',
    top: 0,
    backgroundColor: K.sakura,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderTopRightRadius: 2,
    borderBottomLeftRadius: 2,
  },
});
