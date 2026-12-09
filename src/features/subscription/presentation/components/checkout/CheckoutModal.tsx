import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';
import { type CheckoutStep, useCheckoutFlow } from '../../hooks/useCheckoutFlow';
import { BankTransferStep } from './BankTransferStep';
import { GoldActiveStep } from './GoldActiveStep';
import { MethodStep } from './MethodStep';
import { PlanStep } from './PlanStep';
import { ReviewStep } from './ReviewStep';
import { StepProgress } from './StepProgress';

const PROGRESS: Partial<Record<CheckoutStep, number>> = {
  plan: 0,
  method: 1,
  bank: 1,
  review: 2,
  success: 2,
};

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * The whole Gold checkout in one full-screen sheet. One flow for every payment method:
 * plan → method → (bank transfer: transfer + upload slip) → under review → Gold.
 * Reopening it resumes wherever the member's payment is.
 */
export function CheckoutModal({ visible, onClose }: CheckoutModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      {/* Mounted only while open, so each opening starts fresh from the member's latest status. */}
      {visible && <CheckoutContent onClose={onClose} />}
    </Modal>
  );
}

function CheckoutContent({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const flow = useCheckoutFlow();
  const { step } = flow;
  const selectedPlan = flow.plans.find((plan) => plan.code === flow.planCode) ?? null;
  const canGoBack = step === 'method';
  const progress = PROGRESS[step];

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#1C1C1C', '#000000']} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerBar}>
            {canGoBack ? (
              <HeaderButton icon="chevron-back" label={t('common.back')} onPress={() => flow.setStep('plan')} />
            ) : (
              <View style={styles.headerSpacer} />
            )}
            <View style={styles.brand}>
              <Ionicons name="diamond" size={14} color={colors.primary} />
              <Text style={styles.brandText}>{t('subscription.checkout.brand')}</Text>
            </View>
            <HeaderButton icon="close" label={t('common.close')} onPress={onClose} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {t(`subscription.checkout.titles.${step}`)}
          </Text>
          {progress !== undefined && <StepProgress current={progress} />}
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.sheet}
        contentContainerStyle={styles.sheetContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {(step === 'loading' || ((step === 'bank' || step === 'review') && !flow.pending)) && (
          // The bank/review steps briefly wait for the refreshed payment after checkout.
          <ActivityIndicator style={styles.loader} size="large" color={colors.primaryDark} />
        )}

        {step === 'error' && (
          <View style={styles.error}>
            <Ionicons name="cloud-offline" size={40} color={colors.textMuted} />
            <Text style={styles.errorText}>{t('subscription.checkout.loadError')}</Text>
            <GradientButton label={t('notifications.tryAgain')} icon="refresh" onPress={flow.retry} />
          </View>
        )}

        {step === 'plan' && (
          <PlanStep
            plans={flow.plans}
            isLoading={flow.plansLoading}
            initialPlanCode={flow.planCode}
            rejection={flow.lastRejection}
            promotion={flow.promotion}
            isClaiming={flow.isClaiming}
            onClaimPromotion={() => void flow.claimPromotion()}
            onContinue={flow.choosePlan}
          />
        )}

        {step === 'method' && (
          <MethodStep
            plan={selectedPlan}
            methods={flow.methods}
            isSubmitting={flow.isCheckingOut}
            onChangePlan={() => flow.setStep('plan')}
            onContinue={flow.chooseMethod}
          />
        )}

        {step === 'bank' && flow.pending && (
          <BankTransferStep
            payment={flow.pending}
            bankOption={flow.bankOption}
            slip={flow.slip}
            onSlipChange={flow.setSlip}
            isUploading={flow.isUploading}
            isCancelling={flow.isCancelling}
            onSubmit={flow.submitSlip}
            onCancel={flow.cancelPending}
          />
        )}

        {step === 'review' && flow.pending && (
          <ReviewStep
            payment={flow.pending}
            isRefreshing={flow.isRefreshing}
            onRefresh={() => void flow.refresh()}
            onReplaceSlip={() => flow.setStep('bank')}
            onDone={onClose}
          />
        )}

        {(step === 'success' || step === 'active') && (
          <GoldActiveStep
            variant={step}
            paidUntil={flow.mine?.paidUntil ?? null}
            onExtend={() => flow.setStep('plan')}
            onDone={onClose}
          />
        )}
      </ScrollView>
    </View>
  );
}

function HeaderButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.headerButton} onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={colors.textInverse} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.accent,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl + spacing.lg,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  headerSpacer: {
    width: 40,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(254,196,22,0.45)',
  },
  brandText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.h1,
    color: colors.textInverse,
    marginTop: spacing.lg,
  },
  sheet: {
    flex: 1,
    marginTop: -spacing.xl2,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.lg + 4,
    borderTopRightRadius: radii.lg + 4,
  },
  sheetContent: {
    padding: spacing.xl,
    paddingBottom: spacing.giant,
  },
  loader: {
    marginTop: spacing.giant,
  },
  error: {
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.huge,
  },
  errorText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
