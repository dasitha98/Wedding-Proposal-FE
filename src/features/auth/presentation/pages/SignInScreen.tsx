import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../../../app/navigation/types';
import { ApiRequestError } from '../../../../core/api/apiClient';
import { colors, spacing, typography } from '../../../../shared/theme';
import { AuthTextField } from '../components/AuthTextField';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { GradientButton } from '../components/GradientButton';
import { completeGoogleSignIn, signIn } from '../state/authSlice';
import { useAppDispatch } from '../../../../app/store/hooks';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignIn'>;

export function SignInScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  // Matches the backend's seeded dev account (see Program.cs SeedDevDataAsync) so Sign In
  // works with a single tap while developing against the in-memory database.
  const [email, setEmail] = useState(__DEV__ ? 'demo@wedproposal.app' : '');
  const [password, setPassword] = useState(__DEV__ ? 'Password123' : '');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await dispatch(signIn({ email: email.trim(), password })).unwrap();
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === 'EMAIL_NOT_VERIFIED') {
        navigation.navigate('RegisterOtpVerification', { email: email.trim() });
        return;
      }
      setError(err instanceof Error ? err.message : t('common.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuthCode = async (code: string, state: string) => {
    try {
      await dispatch(completeGoogleSignIn({ code, state })).unwrap();
    } catch (err) {
      Alert.alert(t('auth.signIn.googleFailedTitle'), err instanceof Error ? err.message : t('common.genericError'));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Ionicons name="flame" size={40} color={colors.primary} />
            <Text style={styles.title}>{t('auth.signIn.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.signIn.subtitle')}</Text>
          </View>

          <AuthTextField
            label={t('auth.signIn.emailLabel')}
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.signIn.emailPlaceholder')}
            keyboardType="email-address"
          />

          <AuthTextField
            label={t('auth.signIn.passwordLabel')}
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.signIn.passwordPlaceholder')}
            secure
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Text style={styles.forgotLink} onPress={() => navigation.navigate('ForgotPassword')}>
            {t('auth.signIn.forgotPassword')}
          </Text>

          <GradientButton label={t('auth.signIn.submit')} onPress={handleSignIn} isLoading={isSubmitting} />

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('auth.signIn.or')}</Text>
            <View style={styles.dividerLine} />
          </View>

          <GoogleSignInButton
            onAuthCode={handleGoogleAuthCode}
            onError={(message) => Alert.alert(t('auth.signIn.googleTitle'), message)}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>{t('auth.signIn.noAccount')}</Text>
            <Text style={styles.footerLink} onPress={() => navigation.navigate('SignUp')}>
              {t('auth.signIn.signUpLink')}
            </Text>
          </View>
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
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  forgotLink: {
    ...typography.caption,
    color: colors.primaryDark,
    textAlign: 'right',
    marginBottom: spacing.xl,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  footerText: {
    ...typography.body,
    color: colors.textMuted,
  },
  footerLink: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
});
