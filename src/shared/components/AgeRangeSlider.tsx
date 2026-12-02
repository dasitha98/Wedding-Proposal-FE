import { useCallback, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { useTranslation } from 'react-i18next';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../theme';

const THUMB_SIZE = 24;

interface AgeRangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

export function AgeRangeSlider({ min, max, value, onChange }: AgeRangeSliderProps) {
  const { t } = useTranslation();
  const [trackWidth, setTrackWidth] = useState(0);
  const usableWidth = Math.max(trackWidth - THUMB_SIZE, 1);

  const valueToX = useCallback(
    (age: number) => ((age - min) / (max - min)) * usableWidth,
    [min, max, usableWidth]
  );
  const xToValue = useCallback(
    (x: number) => Math.round(min + (x / usableWidth) * (max - min)),
    [min, max, usableWidth]
  );

  const lowX = useSharedValue(valueToX(value[0]));
  const highX = useSharedValue(valueToX(value[1]));

  const handleLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  // Every gesture tick reports the live position to the parent so the
  // numeric label and the query draft stay in sync while dragging.
  const reportLow = useCallback(
    (x: number) => onChange([xToValue(x), value[1]]),
    [onChange, value, xToValue]
  );
  const reportHigh = useCallback(
    (x: number) => onChange([value[0], xToValue(x)]),
    [onChange, value, xToValue]
  );

  const lowGesture = Gesture.Pan()
    .onChange((event) => {
      lowX.value = Math.min(Math.max(lowX.value + event.changeX, 0), highX.value);
      runOnJS(reportLow)(lowX.value);
    });

  const highGesture = Gesture.Pan()
    .onChange((event) => {
      highX.value = Math.min(Math.max(highX.value + event.changeX, lowX.value), usableWidth);
      runOnJS(reportHigh)(highX.value);
    });

  if (trackWidth > 0) {
    lowX.value = valueToX(value[0]);
    highX.value = valueToX(value[1]);
  }

  const lowThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lowX.value }],
  }));
  const highThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: highX.value }],
  }));
  const fillStyle = useAnimatedStyle(() => ({
    left: lowX.value + THUMB_SIZE / 2,
    right: usableWidth - highX.value + THUMB_SIZE / 2,
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.valueLabel}>{t('common.ageRangeYears', { low: value[0], high: value[1] })}</Text>

      <View style={styles.track} onLayout={handleLayout}>
        <View style={styles.trackBase} />
        <Animated.View style={[styles.trackFill, fillStyle]} />

        <GestureDetector gesture={lowGesture}>
          <Animated.View style={[styles.thumb, lowThumbStyle]} />
        </GestureDetector>

        <GestureDetector gesture={highGesture}>
          <Animated.View style={[styles.thumb, highThumbStyle]} />
        </GestureDetector>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  valueLabel: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  track: {
    height: THUMB_SIZE,
    justifyContent: 'center',
  },
  trackBase: {
    position: 'absolute',
    left: THUMB_SIZE / 2,
    right: THUMB_SIZE / 2,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  trackFill: {
    position: 'absolute',
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
