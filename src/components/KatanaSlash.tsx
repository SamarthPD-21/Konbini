import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { K } from '@/constants/konbini';

const native = Platform.OS !== 'web';

type KatanaSlashProps = {
  // Change this number to replay the slash.
  playKey: number;
  delay?: number;
  angle?: string;
};

/**
 * A katana streak that sweeps across whatever it is placed inside,
 * leaving a glowing gold cut that fades away. Place it last inside a
 * container with overflow: 'hidden'.
 */
export default function KatanaSlash({ playKey, delay = 0, angle = '-9deg' }: KatanaSlashProps) {
  const [width, setWidth] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (width === 0) return;
    progress.setValue(0);
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(progress, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: native,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [playKey, width, delay, progress]);

  // 0 → 0.35: blade crosses; 0.1 → 0.35: cut is drawn; 0.55 → 1: cut fades.
  const bladeX = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [-width * 0.7, width * 1.4, width * 1.4],
  });
  const cutScale = progress.interpolate({
    inputRange: [0, 0.1, 0.35, 1],
    outputRange: [0, 0, 1, 1],
  });
  const cutOpacity = progress.interpolate({
    inputRange: [0, 0.1, 0.55, 1],
    outputRange: [0, 1, 1, 0],
  });
  const flash = progress.interpolate({
    inputRange: [0, 0.2, 0.3, 0.5],
    outputRange: [0, 0, 0.18, 0],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={styles.layer}
      pointerEvents="none"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Animated.View style={[styles.flash, { opacity: flash }]} />
      <View style={[styles.track, { transform: [{ rotate: angle }] }]}>
        <Animated.View
          style={[styles.cut, { opacity: cutOpacity, transform: [{ scaleX: cutScale }] }]}
        />
        <Animated.View
          style={[styles.blade, { width: width * 0.55, transform: [{ translateX: bladeX }] }]}>
          <View style={styles.edge} />
          <View style={styles.tsuba} />
          <View style={styles.handle} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  flash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
  },
  track: {
    position: 'absolute',
    top: '50%',
    left: '-10%',
    width: '120%',
    height: 10,
    marginTop: -5,
    justifyContent: 'center',
  },
  cut: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: K.gold,
    shadowColor: K.gold,
    shadowOpacity: 1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  blade: {
    position: 'absolute',
    left: 0,
    height: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  edge: {
    flex: 1,
    height: 3,
    backgroundColor: '#F4F1EA',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 5,
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  tsuba: {
    width: 4,
    height: 12,
    borderRadius: 2,
    backgroundColor: K.gold,
  },
  handle: {
    width: 36,
    height: 6,
    borderRadius: 3,
    backgroundColor: K.vermilionDark,
  },
});
