import * as ExpoSplashScreen from 'expo-splash-screen';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { APP_NAME, APP_TAGLINE, Radius, Spacing } from '@/constants';
import { useAppTheme } from '@/stores';

export type SplashScreenProps = {
  onFinish: () => void;
};

const HOLD_DURATION_MS = 2100;
const EXIT_DURATION_MS = 520;

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const exitingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const containerOpacity = useSharedValue(1);
  const containerScale = useSharedValue(1);
  const logoScale = useSharedValue(0.72);
  const logoOpacity = useSharedValue(0);
  const ringScale = useSharedValue(0.92);
  const ringOpacity = useSharedValue(0.42);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(18);
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(12);
  const progress = useSharedValue(0);

  const startExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    containerScale.value = withTiming(1.05, {
      duration: EXIT_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
    containerOpacity.value = withTiming(
      0,
      {
        duration: EXIT_DURATION_MS,
        easing: Easing.inOut(Easing.cubic),
      },
      (finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(onFinish);
        }
      },
    );
  }, [containerOpacity, containerScale, onFinish]);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 120, mass: 0.9 });

    ringScale.value = withRepeat(
      withTiming(1.18, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    ringOpacity.value = withRepeat(
      withTiming(0.14, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );

    titleOpacity.value = withDelay(
      260,
      withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }),
    );
    titleTranslateY.value = withDelay(
      260,
      withTiming(0, { duration: 520, easing: Easing.out(Easing.cubic) }),
    );

    taglineOpacity.value = withDelay(
      520,
      withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) }),
    );
    taglineTranslateY.value = withDelay(
      520,
      withTiming(0, { duration: 560, easing: Easing.out(Easing.cubic) }),
    );

    progress.value = withDelay(
      220,
      withTiming(1, { duration: HOLD_DURATION_MS - 300, easing: Easing.inOut(Easing.cubic) }),
    );

    timerRef.current = setTimeout(startExit, HOLD_DURATION_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [
    logoOpacity,
    logoScale,
    progress,
    ringOpacity,
    ringScale,
    startExit,
    taglineOpacity,
    taglineTranslateY,
    titleOpacity,
    titleTranslateY,
  ]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ scale: containerScale.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const progressFillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progress.value * 100)}%`,
  }));

  const backgroundColor = isDark ? '#1A144D' : '#5141F2';
  const topOrbColor = isDark ? '#3F32B8' : '#7A6BFF';
  const bottomOrbColor = isDark ? '#1C5B5A' : '#3FD3A0';

  return (
    <Animated.View
      onLayout={() => {
        ExpoSplashScreen.hideAsync().catch(() => undefined);
      }}
      style={[styles.overlay, { backgroundColor }, containerStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Skip splash screen"
        onPress={startExit}
        style={styles.pressArea}>
        {/* Ambient Background Glows */}
        <View style={[styles.topOrb, { backgroundColor: topOrbColor }]} />
        <View style={[styles.bottomOrb, { backgroundColor: bottomOrbColor }]} />

        {/* Center Brand Identity */}
        <View style={styles.centerBlock}>
          <View style={styles.logoStage}>
            <Animated.View style={[styles.pulseRing, ringStyle]} />
            <Animated.View style={[styles.outerRing, logoStyle]}>
              <View style={styles.logoTile}>
                <SymbolView
                  name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
                  size={44}
                  tintColor="#5141F2"
                />
              </View>
            </Animated.View>
          </View>

          <Animated.Text style={[styles.appName, titleStyle]}>{APP_NAME}</Animated.Text>

          <Animated.View style={[styles.taglinePill, taglineStyle]}>
            <Text style={styles.tagline}>{APP_TAGLINE}</Text>
          </Animated.View>
        </View>

        {/* Bottom Progress Indicator */}
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, Spacing.four) + Spacing.three },
          ]}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, progressFillStyle]} />
          </View>
          <Text style={styles.hint}>Tap to continue</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    overflow: 'hidden',
  },
  pressArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topOrb: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: Radius.pill,
    top: -90,
    right: -80,
    opacity: 0.45,
  },
  bottomOrb: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: Radius.pill,
    bottom: -95,
    left: -75,
    opacity: 0.24,
  },
  centerBlock: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  logoStage: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  pulseRing: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  outerRing: {
    width: 112,
    height: 112,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTile: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B0630',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  appName: {
    color: '#FFFFFF',
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '800',
    letterSpacing: 5,
    textAlign: 'center',
  },
  taglinePill: {
    paddingHorizontal: Spacing.threeHalf,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  tagline: {
    color: 'rgba(255, 255, 255, 0.94)',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.five,
  },
  progressTrack: {
    width: 148,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
  },
  hint: {
    color: 'rgba(255, 255, 255, 0.68)',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
