import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useAppSelector } from '../../../../app/store/hooks';
import { useGetMyProfileQuery } from '../../../profile/data/api/profileApi';
import { CheckoutModal } from '../components/checkout/CheckoutModal';
import { SubscriptionPromoModal, type SubscriptionPromptReason } from '../components/SubscriptionPromoModal';

interface SubscriptionPromptContextValue {
  /** Whether the signed-in member holds a paid (Gold) membership. False while unknown. */
  isPaid: boolean;
  /** Opens the subscription promo; "Subscribe Now" continues to the plan picker. */
  promptSubscription: (reason: SubscriptionPromptReason) => void;
  /** Opens checkout directly (e.g. from the account menu or a payment notification); it
   * resumes a payment in progress or shows an active membership. */
  openCheckout: () => void;
}

const SubscriptionPromptContext = createContext<SubscriptionPromptContextValue | null>(null);

type Step = { kind: 'closed' } | { kind: 'promo'; reason: SubscriptionPromptReason } | { kind: 'checkout' };

/**
 * One app-wide place that owns the subscription upsell, so every locked surface (profile
 * sections, photos, contact, messaging, a just-sent request) opens the same flow.
 * Note the app never unlocks anything itself — the backend decides access.
 */
export function SubscriptionPromptProvider({ children }: { children: ReactNode }) {
  const user = useAppSelector((state) => state.auth.user);
  const isSignedIn = useAppSelector((state) => state.auth.status === 'signedIn');
  const fallbackName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const { data: myProfile } = useGetMyProfileQuery(
    { userId: user?.id ?? '', fallbackName },
    { skip: !isSignedIn || !user?.id }
  );
  const [step, setStep] = useState<Step>({ kind: 'closed' });

  const promptSubscription = useCallback((reason: SubscriptionPromptReason) => {
    setStep({ kind: 'promo', reason });
  }, []);

  const openCheckout = useCallback(() => setStep({ kind: 'checkout' }), []);

  const value = useMemo(
    () => ({ isPaid: myProfile?.isGold ?? false, promptSubscription, openCheckout }),
    [myProfile?.isGold, promptSubscription, openCheckout]
  );

  const close = () => setStep({ kind: 'closed' });

  return (
    <SubscriptionPromptContext.Provider value={value}>
      {children}
      <SubscriptionPromoModal
        visible={step.kind === 'promo'}
        reason={step.kind === 'promo' ? step.reason : 'lockedContent'}
        onSubscribe={openCheckout}
        onClose={close}
      />
      <CheckoutModal visible={step.kind === 'checkout'} onClose={close} />
    </SubscriptionPromptContext.Provider>
  );
}

export function useSubscriptionPrompt(): SubscriptionPromptContextValue {
  const ctx = useContext(SubscriptionPromptContext);
  if (!ctx) throw new Error('useSubscriptionPrompt must be used within a SubscriptionPromptProvider');
  return ctx;
}
