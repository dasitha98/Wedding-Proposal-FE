import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';

import { useAppDispatch } from '../../../../app/store/hooks';
import { ApiRequestError } from '../../../../core/api/apiClient';
import { profileApi } from '../../../profile/data/api/profileApi';
import { profileHttpApi } from '../../../profile/data/api/profileHttpApi';
import {
  type SlipFile,
  useCancelPaymentMutation,
  useCheckoutMutation,
  useClaimPromotionMutation,
  useGetMyPaymentsQuery,
  useGetMySubscriptionQuery,
  useGetPaymentMethodsQuery,
  useGetPlansQuery,
  useGetPromotionQuery,
  useUploadSlipMutation,
} from '../../data/api/subscriptionApi';
import { claimable, type Payment, type PaymentMethod } from '../../domain/entities/Payment';

/**
 * plan → method → bank (transfer + upload slip) → review (waiting for our team) → success.
 * "active" is the landing view for a member who is already Gold with nothing pending.
 */
export type CheckoutStep = 'loading' | 'error' | 'active' | 'plan' | 'method' | 'bank' | 'review' | 'success';

const REVIEW_POLL_MS = 20_000;

/** Where a member should land, given what the server says about them. */
function stepFor(pending: Payment | null, isPaid: boolean): CheckoutStep {
  if (pending?.isAwaitingReview) return 'review';
  if (pending?.method === 'bankTransfer') return 'bank';
  return isPaid ? 'active' : 'plan';
}

/** Owns the checkout flow's state and server calls, so the screens stay presentational. */
export function useCheckoutFlow() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<CheckoutStep>('loading');
  const [planCode, setPlanCode] = useState<string | null>(null);
  const [slip, setSlip] = useState<SlipFile | null>(null);

  const plans = useGetPlansQuery();
  const methods = useGetPaymentMethodsQuery();
  const mine = useGetMySubscriptionQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: step === 'review' ? REVIEW_POLL_MS : 0,
  });
  const payments = useGetMyPaymentsQuery(undefined, { refetchOnMountOrArgChange: true });
  const promotion = useGetPromotionQuery(undefined, { refetchOnMountOrArgChange: true });

  const [checkout, checkoutState] = useCheckoutMutation();
  const [uploadSlip, uploadState] = useUploadSlipMutation();
  const [cancelPayment, cancelState] = useCancelPaymentMutation();
  const [claimPromotionMutation, claimState] = useClaimPromotionMutation();

  const pending = mine.data?.pendingPayment ?? null;
  const bankOption = methods.data?.find((option) => option.method === 'bankTransfer') ?? null;

  /** Gold changes what the whole app shows (Profile.isGold), so once the server says the member
   * is paid, refresh their own profile: the HTTP cache first, which the repository reads through. */
  const refreshMyProfile = useCallback(() => {
    dispatch(profileHttpApi.util.invalidateTags(['MyProfile']));
    dispatch(profileApi.util.invalidateTags(['MyProfile']));
  }, [dispatch]);

  /** Shown on the plan step after a rejection, until the member pays again. */
  const lastRejection = useMemo(() => {
    const latest = payments.data?.[0];
    return !pending && latest?.status === 'failed' ? latest : null;
  }, [payments.data, pending]);

  // Step changes driven by server data are made while rendering (React's "adjust state when
  // data changes" pattern), so there is no extra effect pass. Pick the landing step once the
  // member's status has loaded (the flow is mounted fresh each time checkout opens).
  if (step === 'loading') {
    if (mine.isError) setStep('error');
    else if (mine.data && !mine.isFetching) {
      setStep(stepFor(mine.data.pendingPayment, mine.data.isPaid));
      setPlanCode(mine.data.pendingPayment?.planCode ?? null);
    }
  }

  // While under review, polling notices the decision: the pending payment is gone, and the
  // member is either Gold (approved → celebrate) or not (rejected → explain on the plan step).
  if (step === 'review' && mine.data && !mine.data.pendingPayment) {
    setStep(mine.data.isPaid ? 'success' : 'plan');
  }

  // Side effects of those changes: refresh the member's own profile whenever they're seen as
  // paid, and re-read payments on a fresh plan step so a just-rejected payment shows its reason.
  const isPaidNow = mine.data?.isPaid ?? false;
  useEffect(() => {
    if (isPaidNow) refreshMyProfile();
  }, [isPaidNow, refreshMyProfile]);
  const { refetch: refetchPayments } = payments;
  useEffect(() => {
    if (step === 'plan') void refetchPayments();
  }, [step, refetchPayments]);

  const showError = useCallback(
    (error: unknown) => {
      const message = error instanceof Error ? error.message : t('subscription.checkout.genericError');
      Alert.alert(t('subscription.checkout.errorTitle'), message);
    },
    [t]
  );

  const choosePlan = useCallback((code: string) => {
    setPlanCode(code);
    setStep('method');
  }, []);

  const chooseMethod = useCallback(
    async (method: PaymentMethod) => {
      if (!planCode) return;
      try {
        const result = await checkout({ planCode, method }).unwrap();
        setPlanCode(result.payment.planCode);
        if (result.redirectUrl) {
          // Card: pay on the provider's hosted page, then pick up whatever it decided.
          await WebBrowser.openBrowserAsync(result.redirectUrl);
          const fresh = await mine.refetch();
          setStep(stepFor(fresh.data?.pendingPayment ?? null, fresh.data?.isPaid ?? false));
          return;
        }
        setStep(result.payment.isAwaitingReview ? 'review' : 'bank');
      } catch (error) {
        if (error instanceof ApiRequestError && error.code === 'PAYMENT_PENDING') {
          // A payment is already open (e.g. from another device): continue that one.
          const fresh = await mine.refetch();
          const open = fresh.data?.pendingPayment ?? null;
          Alert.alert(t('subscription.checkout.pendingTitle'), t('subscription.checkout.pendingMessage'));
          setPlanCode(open?.planCode ?? planCode);
          setStep(stepFor(open, fresh.data?.isPaid ?? false));
          return;
        }
        showError(error);
      }
    },
    [planCode, checkout, mine, showError, t]
  );

  const submitSlip = useCallback(async () => {
    if (!pending || !slip) return;
    try {
      await uploadSlip({ paymentId: pending.id, file: slip }).unwrap();
      setSlip(null);
      setStep('review');
    } catch (error) {
      showError(error);
    }
  }, [pending, slip, uploadSlip, showError]);

  const cancelPending = useCallback(async () => {
    if (!pending) return;
    try {
      await cancelPayment(pending.id).unwrap();
      setSlip(null);
      setStep('plan');
    } catch (error) {
      showError(error);
      void mine.refetch();
    }
  }, [pending, cancelPayment, showError, mine]);

  /** One tap: the member becomes Gold for free until the promotion ends. */
  const claimPromotion = useCallback(async () => {
    try {
      await claimPromotionMutation().unwrap();
      setSlip(null);
      refreshMyProfile();
      setStep('success');
    } catch (error) {
      const message = error instanceof Error ? error.message : t('subscription.checkout.genericError');
      Alert.alert(t('subscription.freeOffer.errorTitle'), message);
      void promotion.refetch();
      void mine.refetch();
    }
  }, [claimPromotionMutation, refreshMyProfile, t, promotion, mine]);

  const retry = useCallback(() => {
    setStep('loading');
    void mine.refetch();
  }, [mine]);

  return {
    step,
    setStep,
    plans: plans.data ?? [],
    plansLoading: plans.isLoading,
    methods: methods.data ?? [],
    bankOption,
    mine: mine.data ?? null,
    pending,
    lastRejection,
    promotion: claimable(promotion.data),
    claimPromotion,
    isClaiming: claimState.isLoading,
    planCode,
    slip,
    setSlip,
    choosePlan,
    chooseMethod,
    submitSlip,
    cancelPending,
    retry,
    isCheckingOut: checkoutState.isLoading,
    isUploading: uploadState.isLoading,
    isCancelling: cancelState.isLoading,
    isRefreshing: mine.isFetching,
    refresh: mine.refetch,
  };
}

export type CheckoutFlow = ReturnType<typeof useCheckoutFlow>;
