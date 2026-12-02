import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import { navigationRef } from '../../../../app/navigation/navigationRef';
import { useAppSelector } from '../../../../app/store/hooks';
import { AuthPromptModal } from '../components/AuthPromptModal';

interface AuthGateContextValue {
  isGuest: boolean;
  requireAuth: (action: () => void) => void;
}

const AuthGateContext = createContext<AuthGateContextValue | null>(null);

/**
 * Lets guests browse Discover and profile details freely, but gates anything that needs
 * an account (filters, tabs, sending a request, favouriting, messaging) behind the
 * sign-in prompt.
 */
export function AuthGateProvider({ children }: { children: ReactNode }) {
  const isGuest = useAppSelector((state) => state.auth.status === 'signedOut');
  const [isPromptVisible, setPromptVisible] = useState(false);

  const requireAuth = useCallback(
    (action: () => void) => {
      if (isGuest) {
        setPromptVisible(true);
        return;
      }
      action();
    },
    [isGuest]
  );

  return (
    <AuthGateContext.Provider value={{ isGuest, requireAuth }}>
      {children}
      <AuthPromptModal
        visible={isPromptVisible}
        onClose={() => setPromptVisible(false)}
        onSignIn={() => {
          setPromptVisible(false);
          if (navigationRef.isReady()) navigationRef.navigate('SignIn');
        }}
        onSignUp={() => {
          setPromptVisible(false);
          if (navigationRef.isReady()) navigationRef.navigate('SignUp');
        }}
      />
    </AuthGateContext.Provider>
  );
}

export function useAuthGate() {
  const ctx = useContext(AuthGateContext);
  if (!ctx) throw new Error('useAuthGate must be used within an AuthGateProvider');
  return ctx;
}
