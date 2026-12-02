import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../../../app/navigation/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { GradientButton } from '../components/GradientButton';
import { OtpInput } from '../components/OtpInput';
import { authRepository } from '../state/authSlice';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'OtpVerification'>;
type OtpRouteProp = RouteProp<AuthStackParamList, 'OtpVerification'>;

const RESEND_COOLDOWN_SECONDS = 60;

export function OtpVerificationScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { params } = useRoute<OtpRouteProp>();
  const { email } = params;

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => Math.max(prev - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async () => {
    setError(null);
    if (code.length !== 6) {
      setError(t('auth.otp.errorCodeLength'));
      return;
    }

    setIsVerifying(true);
    try {
      const { resetToken } = await authRepository.verifyPasswordResetOtp(email, code);
      navigation.navigate('ResetPassword', { email, resetToken });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.genericError'));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setIsResending(true);
    try {
      const { resendAvailableInSeconds } = await authRepository.requestPasswordResetOtp(email);
      setCooldown(resendAvailableInSeconds);
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.genericError'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Ionicons name="shield-checkmark-outline" size={40} color={colors.primary} />
            <Text style={styles.title}>{t('auth.otp.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.otp.resetSubtitle', { email })}</Text>
          </View>

          <OtpInput value={code} onChangeText={setCode} />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.spacer} />

          <GradientButton label={t('auth.otp.submit')} onPress={handleVerify} isLoading={isVerifying} />

          <Text
            style={[styles.resendText, cooldown > 0 && styles.resendTextDisabled]}
            onPress={cooldown === 0 && !isResending ? handleResend : undefined}
          >
            {cooldown > 0
              ? t('auth.otp.resendIn', { seconds: cooldown })
              : isResending
                ? t('auth.otp.sending')
                : t('auth.otp.resend')}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.xl2,
    paddingBottom: spacing.giant,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    gap: spacing.xs,
  },
  title: {
    ...typography.h1,
    fontSize: 24,
    color: colors.text,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  spacer: {
    height: spacing.xxl,
  },
  resendText: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  resendTextDisabled: {
    color: colors.textMuted,
    fontWeight: '500',
  },
});
