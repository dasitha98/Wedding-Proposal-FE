import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../../../app/navigation/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { authRepository } from '../state/authSlice';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim()) {
      setError(t('auth.forgotPassword.errorEmailRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      await authRepository.requestPasswordResetOtp(email.trim());
      navigation.navigate('OtpVerification', { email: email.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Ionicons name="key-outline" size={40} color={colors.primary} />
            <Text style={styles.title}>{t('auth.forgotPassword.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.forgotPassword.subtitle')}</Text>
          </View>

          <AuthTextField
            label={t('auth.forgotPassword.emailLabel')}
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.forgotPassword.emailPlaceholder')}
            keyboardType="email-address"
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <GradientButton label={t('auth.forgotPassword.submit')} onPress={handleSubmit} isLoading={isSubmitting} />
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
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
});
