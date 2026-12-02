import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../../../app/store/hooks';
import { Checkbox, ConfirmDialog } from '../../../../shared/components';
import { colors, spacing, typography } from '../../../../shared/theme';
import { useDeleteAccountMutation, useGetAccountInfoQuery } from '../../data/api/authApi';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { signOut } from '../state/authSlice';

export function DeleteAccountScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { data: accountInfo, isLoading: isLoadingInfo, isError: isInfoError, refetch } = useGetAccountInfoQuery();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation();

  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [isConfirmVisible, setConfirmVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsPassword = accountInfo?.hasPassword ?? true;

  const handleContinue = () => {
    setError(null);
    if (!understood) {
      setError(t('auth.deleteAccount.errorConfirm'));
      return;
    }
    if (needsPassword && !password) {
      setError(t('auth.deleteAccount.errorPassword'));
      return;
    }
    setConfirmVisible(true);
  };

  const handleDelete = async () => {
    try {
      await deleteAccount({ password: needsPassword ? password : undefined }).unwrap();
      setConfirmVisible(false);
      // The account no longer exists — clear the local session. The navigator swaps to the
      // signed-out stack as soon as auth status flips.
      dispatch(signOut());
    } catch (err) {
      setConfirmVisible(false);
      setError(err instanceof Error ? err.message : t('common.genericError'));
    }
  };

  if (isLoadingInfo) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Ionicons name="warning-outline" size={40} color={colors.danger} />
            <Text style={styles.title}>{t('auth.deleteAccount.title')}</Text>
            <Text style={styles.body}>{t('auth.deleteAccount.description')}</Text>
          </View>

          {isInfoError && (
            <Text style={styles.errorText} onPress={refetch}>
              {t('common.genericError')}
            </Text>
          )}

          {needsPassword ? (
            <AuthTextField
              label={t('auth.deleteAccount.passwordLabel')}
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              placeholder={t('auth.deleteAccount.passwordPlaceholder')}
              secure
            />
          ) : (
            <Text style={styles.body}>{t('auth.deleteAccount.googleNote')}</Text>
          )}

          <Checkbox
            label={t('auth.deleteAccount.understand')}
            checked={understood}
            onToggle={() => setUnderstood((value) => !value)}
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.button}>
            <GradientButton
              label={t('auth.deleteAccount.submit')}
              icon="trash-outline"
              variant="outline"
              onPress={handleContinue}
              isLoading={isDeleting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={isConfirmVisible}
        title={t('auth.deleteAccount.confirmTitle')}
        message={t('auth.deleteAccount.confirmMessage')}
        confirmLabel={t('auth.deleteAccount.confirmButton')}
        cancelLabel={t('common.cancel')}
        destructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmVisible(false)}
      />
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl2,
    paddingBottom: spacing.giant,
    gap: spacing.md,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  button: {
    marginTop: spacing.md,
  },
});
