import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useAppSelector } from '../../../../app/store/hooks';
import { useGetMyProfileQuery } from '../../../profile/data/api/profileApi';
import { PaymentPlansModal } from '../components/PaymentPlansModal';
import { SubscriptionPromoModal, type SubscriptionPromptReason } from '../components/SubscriptionPromoModal';

interface SubscriptionPromptContextValue {
  /** Whether the signed-in member holds a paid (Gold) membership. False while unknown. */
  isPaid: boolean;
  /** Opens the subscription promo; "Subscribe Now" continues to the plan picker. */
  promptSubscription: (reason: SubscriptionPromptReason) => void;
}

const SubscriptionPromptContext = createContext<SubscriptionPromptContextValue | null>(null);

type Step = { kind: 'closed' } | { kind: 'promo'; reason: SubscriptionPromptReason } | { kind: 'plans' };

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

  const value = useMemo(
    () => ({ isPaid: myProfile?.isGold ?? false, promptSubscription }),
    [myProfile?.isGold, promptSubscription]
  );

  const close = () => setStep({ kind: 'closed' });

  return (
    <SubscriptionPromptContext.Provider value={value}>
      {children}
      <SubscriptionPromoModal
        visible={step.kind === 'promo'}
        reason={step.kind === 'promo' ? step.reason : 'lockedContent'}
        onSubscribe={() => setStep({ kind: 'plans' })}
        onClose={close}
      />
      <PaymentPlansModal visible={step.kind === 'plans'} country={myProfile?.residency.country} onClose={close} />
    </SubscriptionPromptContext.Provider>
  );
}

export function useSubscriptionPrompt(): SubscriptionPromptContextValue {
  const ctx = useContext(SubscriptionPromptContext);
  if (!ctx) throw new Error('useSubscriptionPrompt must be used within a SubscriptionPromptProvider');
  return ctx;
}
