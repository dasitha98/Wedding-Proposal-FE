import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { authApi } from '../../features/auth/data/api/authApi';
import { authReducer } from '../../features/auth/presentation/state/authSlice';
import { discoverApi } from '../../features/discover/data/api/discoverApi';
import { discoverHttpApi } from '../../features/discover/data/api/discoverHttpApi';
import { messagesApi } from '../../features/messages/data/api/messagesApi';
import { messagesHttpApi } from '../../features/messages/data/api/messagesHttpApi';
import { notificationsApi } from '../../features/notifications/data/api/notificationsApi';
import { profileApi } from '../../features/profile/data/api/profileApi';
import { profileHttpApi } from '../../features/profile/data/api/profileHttpApi';
import { requestsApi } from '../../features/requests/data/api/requestsApi';
import { requestsHttpApi } from '../../features/requests/data/api/requestsHttpApi';
import { savedApi } from '../../features/saved/data/api/savedApi';
import { savedHttpApi } from '../../features/saved/data/api/savedHttpApi';
import { safetyApi } from '../../features/safety/data/api/safetyApi';
import { subscriptionApi } from '../../features/subscription/data/api/subscriptionApi';
import { languageReducer } from '../../shared/i18n/languageSlice';
import { dropdownReducer } from '../../shared/state/dropdownSlice';
import { setStoreRef } from './storeRef';

/** Discover results are viewer-specific (the backend excludes the signed-in user's own profile),
 * so any cached page must be dropped whenever the signed-in user changes. */
const viewerChangeListener = createListenerMiddleware();
viewerChangeListener.startListening({
  predicate: (_action, currentState, previousState) =>
    (currentState as RootState).auth.user?.id !== (previousState as RootState).auth.user?.id,
  effect: (_action, { dispatch }) => {
    dispatch(discoverApi.util.resetApiState());
    dispatch(discoverHttpApi.util.resetApiState());
    // Notifications belong to the signed-in member.
    dispatch(notificationsApi.util.resetApiState());
    // So are membership and payments.
    dispatch(subscriptionApi.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    language: languageReducer,
    dropdown: dropdownReducer,
    [authApi.reducerPath]: authApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [profileHttpApi.reducerPath]: profileHttpApi.reducer,
    [discoverApi.reducerPath]: discoverApi.reducer,
    [discoverHttpApi.reducerPath]: discoverHttpApi.reducer,
    [messagesApi.reducerPath]: messagesApi.reducer,
    [messagesHttpApi.reducerPath]: messagesHttpApi.reducer,
    [requestsApi.reducerPath]: requestsApi.reducer,
    [requestsHttpApi.reducerPath]: requestsHttpApi.reducer,
    [savedApi.reducerPath]: savedApi.reducer,
    [savedHttpApi.reducerPath]: savedHttpApi.reducer,
    [safetyApi.reducerPath]: safetyApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
    [subscriptionApi.reducerPath]: subscriptionApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(viewerChangeListener.middleware).concat(
      authApi.middleware,
      profileApi.middleware,
      profileHttpApi.middleware,
      discoverApi.middleware,
      discoverHttpApi.middleware,
      messagesApi.middleware,
      messagesHttpApi.middleware,
      requestsApi.middleware,
      requestsHttpApi.middleware,
      savedApi.middleware,
      savedHttpApi.middleware,
      safetyApi.middleware,
      notificationsApi.middleware,
      subscriptionApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

setStoreRef(store.dispatch, store.getState);
