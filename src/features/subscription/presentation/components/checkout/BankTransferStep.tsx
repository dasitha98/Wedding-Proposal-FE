import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';
import type { SlipFile } from '../../../data/api/subscriptionApi';
import { formatMoney, type Payment, type PaymentMethodOption } from '../../../domain/entities/Payment';
import { CopyRow } from './CopyRow';
import { SlipUploader } from './SlipUploader';

interface BankTransferStepProps {
  payment: Payment;
  bankOption: PaymentMethodOption | null;
  slip: SlipFile | null;
  onSlipChange: (slip: SlipFile | null) => void;
  isUploading: boolean;
  isCancelling: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

/** Step 1: transfer to our account quoting the reference. Step 2: upload the slip. */
export function BankTransferStep({
  payment,
  bankOption,
  slip,
  onSlipChange,
  isUploading,
  isCancelling,
  onSubmit,
  onCancel,
}: BankTransferStepProps) {
  const { t } = useTranslation();
  const account = bankOption?.bankAccount;
  const amount = formatMoney(payment.amount, payment.currency);

  return (
    <View style={styles.container}>
      <LinearGradient colors={colors.gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.amountCard}>
        <Text style={styles.amountLabel}>{t('subscription.checkout.amountToPay')}</Text>
        <Text style={styles.amount} accessibilityRole="header">
          {amount}
        </Text>
        <Text style={styles.amountPlan}>{t('subscription.checkout.goldPlan', { count: payment.months })}</Text>
        <View style={styles.referenceBox}>
          <CopyRow label={t('subscription.checkout.reference')} value={payment.orderReference} emphasize tone="light" />
        </View>
      </LinearGradient>

      <StepHeading number={1} title={t('subscription.checkout.bank.transferTitle')} />
      <Text style={styles.body}>{t('subscription.checkout.bank.transferBody', { reference: payment.orderReference })}</Text>

      <LinearGradient colors={['#1E1E1E', '#000000']} style={styles.accountCard}>
        <View style={styles.accountHeader}>
          <Ionicons name="business" size={18} color={colors.primary} />
          <Text style={styles.accountBank}>{account?.bankName ?? t('subscription.checkout.bank.title')}</Text>
        </View>
        {account?.accountNumber ? (
          <>
            {account.accountName && <CopyRow label={t('subscription.checkout.bank.accountName')} value={account.accountName} />}
            <CopyRow label={t('subscription.checkout.bank.accountNumber')} value={account.accountNumber} emphasize />
            {account.branch && <CopyRow label={t('subscription.checkout.bank.branch')} value={account.branch} />}
            {account.swiftCode && <CopyRow label={t('subscription.checkout.bank.swift')} value={account.swiftCode} />}
          </>
        ) : (
          <Text style={styles.accountMissing}>{t('subscription.checkout.bank.detailsMissing')}</Text>
        )}
      </LinearGradient>

      <StepHeading number={2} title={t('subscription.checkout.bank.uploadTitle')} />
      {payment.slipUploadedAt && !slip && (
        <View style={styles.existing}>
          <Ionicons name="checkmark-done" size={16} color={colors.primaryDark} />
          <Text style={styles.existingText}>{t('subscription.checkout.slip.alreadyUploaded')}</Text>
        </View>
      )}
      <SlipUploader
        slip={slip}
        onChange={onSlipChange}
        maxBytes={bankOption?.maxSlipBytes ?? null}
        acceptedTypes={bankOption?.acceptedSlipTypes ?? null}
        disabled={isUploading}
      />

      <GradientButton
        label={t('subscription.checkout.slip.submit')}
        icon="paper-plane"
        isLoading={isUploading}
        disabled={!slip || isCancelling}
        onPress={onSubmit}
      />

      <Pressable
        onPress={onCancel}
        disabled={isCancelling || isUploading}
        style={styles.cancel}
        hitSlop={8}
        accessibilityRole="button"
      >
        <Text style={styles.cancelText}>
          {isCancelling ? t('subscription.checkout.cancelling') : t('subscription.checkout.cancelPayment')}
        </Text>
      </Pressable>
    </View>
  );
}

function StepHeading({ number, title }: { number: number; title: string }) {
  return (
    <View style={styles.stepHeading}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepTitle} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  amountCard: {
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  amountLabel: {
    ...typography.caption,
    color: 'rgba(0,0,0,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amount: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.onPrimary,
    marginTop: spacing.xs,
  },
  amountPlan: {
    ...typography.bodyStrong,
    color: 'rgba(0,0,0,0.7)',
  },
  referenceBox: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  stepHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: colors.primary,
    fontWeight: '800',
  },
  stepTitle: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
  accountCard: {
    borderRadius: radii.md + 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    marginBottom: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  accountBank: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
  accountMissing: {
    ...typography.body,
    color: 'rgba(255,255,255,0.75)',
    paddingVertical: spacing.sm,
  },
  existing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  existingText: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  cancel: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
  },
  cancelText: {
    ...typography.bodyStrong,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
