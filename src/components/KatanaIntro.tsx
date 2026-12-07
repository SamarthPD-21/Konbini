import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { Animated, Dimensions, Easing, Platform, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';

const { width: W, height: H } = Dimensions.get('window');
const HALF = H / 2;
const native = Platform.OS !== 'web';

// The shop-sign logo. It is drawn twice (once in each half) so the cut lines up exactly.
function Sign() {
  return (
    <View style={styles.sign}>
      <View style={styles.sun}>
        <Text style={styles.sunText}>コ</Text>
      </View>
      <Text style={styles.jp}>コンビニ・キャンパス</Text>
      <Text style={styles.title}>KONBINI CAMPUS</Text>
      <Text style={styles.tagline}>Ready for your next class, senpai</Text>
    </View>
  );
}

/**
 * Opening scene: the sign fades in, a katana flashes across the middle,
 * then the screen splits into two halves that fall away to reveal the store.
 */
export default function KatanaIntro() {
  const [visible, setVisible] = useState(true);
  const [fadeIn] = useState(() => new Animated.Value(0));
  const [blade] = useState(() => new Animated.Value(0));
  const [split] = useState(() => new Animated.Value(0));

  const play = () => {
    SplashScreen.hideAsync().catch(() => {});
    Animated.sequence([
      Animated.timing(fadeIn, { toValue: 1, duration: 450, useNativeDriver: native }),
      Animated.delay(250),
      Animated.timing(blade, {
        toValue: 1,
        duration: 260,
        easing: Easing.in(Easing.quad),
        useNativeDriver: native,
      }),
      Animated.delay(140),
      Animated.timing(split, {
        toValue: 1,
        duration: 700,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: native,
      }),
    ]).start(() => setVisible(false));
  };

  if (!visible) return null;

  const bladeX = blade.interpolate({ inputRange: [0, 1], outputRange: [-W * 1.2, W * 1.2] });
  // The cut line stays behind the blade, then fades as the halves separate.
  const cutScale = blade.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const cutOpacity = split.interpolate({ inputRange: [0, 0.3], outputRange: [1, 0], extrapolate: 'clamp' });

  const topStyle = {
    transform: [
      { translateY: split.interpolate({ inputRange: [0, 1], outputRange: [0, -HALF - 40] }) },
      { translateX: split.interpolate({ inputRange: [0, 1], outputRange: [0, -30] }) },
      { rotate: split.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-4deg'] }) },
    ],
  };
  const bottomStyle = {
    transform: [
      { translateY: split.interpolate({ inputRange: [0, 1], outputRange: [0, HALF + 40] }) },
      { translateX: split.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) },
      { rotate: split.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '4deg'] }) },
    ],
  };

  return (
    <View style={styles.overlay} onLayout={play} pointerEvents="none">
      {/* top half shows the upper part of the sign */}
      <Animated.View style={[styles.half, styles.topHalf, topStyle]}>
        <Animated.View style={[styles.full, { opacity: fadeIn }]}>
          <Sign />
        </Animated.View>
      </Animated.View>

      {/* bottom half shows the lower part of the same sign */}
      <Animated.View style={[styles.half, styles.bottomHalf, bottomStyle]}>
        <Animated.View style={[styles.full, styles.shiftUp, { opacity: fadeIn }]}>
          <Sign />
        </Animated.View>
      </Animated.View>

      {/* the glowing cut left behind by the blade */}
      <Animated.View
        style={[styles.cut, { opacity: cutOpacity, transform: [{ scaleX: cutScale }] }]}
      />

      {/* the katana itself */}
      <Animated.View style={[styles.blade, { transform: [{ translateX: bladeX }] }]}>
        <View style={styles.bladeEdge} />
        <View style={styles.tsuba} />
        <View style={styles.handle} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
  half: {
    position: 'absolute',
    left: 0,
    width: W,
    height: HALF,
    overflow: 'hidden',
    backgroundColor: K.sumi,
  },
  topHalf: {
    top: 0,
  },
  bottomHalf: {
    top: HALF,
  },
  full: {
    width: W,
    height: H,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shiftUp: {
    marginTop: -HALF,
  },
  sign: {
    alignItems: 'center',
  },
  sun: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: K.vermilion,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  sunText: {
    color: K.paper,
    fontSize: 64,
    fontWeight: '900',
  },
  jp: {
    color: K.gold,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 3,
  },
  title: {
    color: K.paper,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 4,
  },
  tagline: {
    color: K.cream,
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 6,
  },
  cut: {
    position: 'absolute',
    top: HALF - 1.5,
    left: 0,
    width: W,
    height: 3,
    backgroundColor: K.gold,
    shadowColor: K.gold,
    shadowOpacity: 1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  blade: {
    position: 'absolute',
    top: HALF - 4,
    left: 0,
    width: W * 0.9,
    height: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  bladeEdge: {
    flex: 1,
    height: 4,
    backgroundColor: '#F4F1EA',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 6,
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  tsuba: {
    width: 6,
    height: 16,
    borderRadius: 2,
    backgroundColor: K.gold,
  },
  handle: {
    width: 60,
    height: 8,
    borderRadius: 3,
    backgroundColor: K.vermilionDark,
    borderWidth: 1.5,
    borderColor: K.sumiSoft,
  },
});
