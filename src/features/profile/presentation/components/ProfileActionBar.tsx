import { useEffect } from 'react';
import { ActivityIndicator, type DimensionValue, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { RelationshipStatus } from '../../domain/entities/ProfileEnums';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function sendLabel(t: TFunction, status: RelationshipStatus): string {
  switch (status) {
    case 'none':
      return t('profileView.actionBar.sendRequest');
    case 'sent':
      return t('profileView.actionBar.requestSent');
    case 'pending':
      return t('profileView.actionBar.requestPending');
    case 'accepted':
    case 'connected':
      return t('profileView.actionBar.connected');
    case 'declined':
      return t('profileView.actionBar.sendAgain');
    case 'blocked':
      return t('profileView.actionBar.requestBlocked');
    case 'unavailable':
      return t('profileView.actionBar.unavailable');
  }
}

const CAN_SEND: RelationshipStatus[] = ['none', 'declined'];
const IS_WAITING: RelationshipStatus[] = ['sent', 'pending'];
const IS_CONNECTED: RelationshipStatus[] = ['accepted', 'connected'];

interface ProfileActionBarProps {
  relationshipStatus: RelationshipStatus;
  isSending: boolean;
  onSendRequest: () => void;
  onMessage: () => void;
  /** Connected, but messaging needs a subscription: the button opens the upsell instead. */
  isMessagingLocked?: boolean;
  width?: DimensionValue;
  height?: DimensionValue;
}

export function ProfileActionBar({
  relationshipStatus,
  isSending,
  onSendRequest,
  onMessage,
  isMessagingLocked = false,
  width = '100%',
  height,
}: ProfileActionBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isConnected = IS_CONNECTED.includes(relationshipStatus);
  const isWaiting = IS_WAITING.includes(relationshipStatus);
  const canSend = CAN_SEND.includes(relationshipStatus) && !isSending;

  const scale = useSharedValue(1);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isWaiting) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(0.55, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1
      );
    } else {
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [isWaiting, pulse]);

  const pressAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const pulseAnimatedStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const handlePressIn = () => {
    if (canSend) scale.value = withTiming(0.96, { duration: 100 });
  };
  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 150 });
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.md, width, height }]}>
      {isConnected ? (
        <AnimatedPressable
          onPress={onMessage}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={pressAnimatedStyle}
          accessibilityRole="button"
          accessibilityLabel={isMessagingLocked ? t('profileView.actionBar.subscribeToMessage') : t('profileView.actionBar.message')}
        >
          <LinearGradient
            colors={colors.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Ionicons name={isMessagingLocked ? 'lock-closed' : 'chatbubble-ellipses'} size={19} color={colors.onPrimary} />
            <Text style={styles.label}>
              {isMessagingLocked ? t('profileView.actionBar.subscribeToMessage') : t('profileView.actionBar.message')}
            </Text>
          </LinearGradient>
        </AnimatedPressable>
      ) : isWaiting ? (
        <Animated.View style={[styles.button, styles.buttonWaiting, pulseAnimatedStyle]}>
          <Ionicons name="time-outline" size={18} color={colors.primaryDark} />
          <Text style={styles.labelWaiting}>{sendLabel(t, relationshipStatus)}</Text>
        </Animated.View>
      ) : (
        <AnimatedPressable
          onPress={onSendRequest}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={!canSend}
          style={pressAnimatedStyle}
          accessibilityRole="button"
          accessibilityLabel={sendLabel(t, relationshipStatus)}
          accessibilityState={{ disabled: !canSend }}
        >
          <LinearGradient
            colors={canSend ? colors.gradients.primary : [colors.surfaceMuted, colors.surfaceMuted]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            {isSending ? (
              <ActivityIndicator size="small" color={colors.onPrimary} />
            ) : (
              <Ionicons name="heart" size={18} color={canSend ? colors.onPrimary : colors.textMuted} />
            )}
            <Text style={[styles.label, !canSend && styles.labelDisabled]}>
              {sendLabel(t, relationshipStatus)}
            </Text>
          </LinearGradient>
        </AnimatedPressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.giant,
    paddingTop: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonWaiting: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
  labelDisabled: {
    color: colors.textMuted,
  },
  labelWaiting: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
});
