import type { AppDispatch, RootState } from './store';

/**
 * Late-bound reference to the store, set once by store.ts after `configureStore` runs.
 * Repositories (HttpAuthRepository, HttpProfileRepository, ...) need `dispatch`/`getState` to
 * call RTK Query endpoints outside of React components/hooks, but importing `store` directly
 * would create a cycle (store.ts -> authSlice.ts -> HttpAuthRepository.ts -> store.ts). This
 * indirection breaks that cycle: nothing here imports store.ts or any slice.
 */
let dispatchRef: AppDispatch | null = null;
let getStateRef: (() => RootState) | null = null;

export function setStoreRef(dispatch: AppDispatch, getState: () => RootState): void {
  dispatchRef = dispatch;
  getStateRef = getState;
}

export function getDispatch(): AppDispatch {
  if (!dispatchRef) {
    throw new Error('Store has not been initialized yet.');
  }
  return dispatchRef;
}

export function getRootState(): RootState {
  if (!getStateRef) {
    throw new Error('Store has not been initialized yet.');
  }
  return getStateRef();
}
