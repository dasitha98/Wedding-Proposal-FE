import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { hydrate } from '../../features/auth';
import { useAppDispatch } from '../store/hooks';
import { hydrateLanguage } from '../../shared/i18n/languageSlice';
import { colors, spacing } from '../../shared/theme';

const SPLASH_DURATION_MS = 2200;

export function SplashScreen() {
  const dispatch = useAppDispatch();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const underlineWidth = useRef(new Animated.Value(0)).current;
  const sparklePulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Resolved during the splash animation window so the language is
    // already applied by the time the first real screen renders.
    dispatch(hydrateLanguage());
  }, [dispatch]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.timing(underlineWidth, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(sparklePulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sparklePulse, {
          toValue: 0.4,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // RootNavigator swaps from Splash to the signed-in/signed-out screen
    // set automatically once `status` changes — no explicit navigation call
    // needed here.
    const timer = setTimeout(() => {
      dispatch(hydrate());
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [fade, scale, underlineWidth, sparklePulse, dispatch]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../../assets/Loading image.webp')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <LinearGradient colors={colors.gradients.card} style={styles.overlay} pointerEvents="none" />

      <Animated.View
        style={[
          styles.content,
          { opacity: fade, transform: [{ scale }] },
        ]}
      >
        <View style={styles.titleRow}>
          <Animated.View style={{ opacity: sparklePulse }}>
            <Ionicons name="sparkles" size={20} color={colors.secondary} />
          </Animated.View>
          <Text style={styles.title}>Marriage Proposals</Text>
          <Animated.View style={{ opacity: sparklePulse }}>
            <Ionicons name="sparkles" size={20} color={colors.secondary} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.underline,
            {
              width: underlineWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '60%'],
              }),
            },
          ]}
        />

        <Text style={styles.tagline}>Where families begin forever</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.photoPlaceholder,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: '18%',
    paddingHorizontal: spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: colors.secondary,
    textAlign: 'center',
  },
  underline: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.secondary,
    marginTop: spacing.md,
    alignSelf: 'center',
  },
  tagline: {
    marginTop: spacing.lg,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textInverse,
    opacity: 0.85,
  },
});
