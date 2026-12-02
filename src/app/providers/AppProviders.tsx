import type { PropsWithChildren } from "react";
import { Platform, Pressable } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";

import { store } from "../store/store";
import { useAppDispatch } from "../store/hooks";
import { openIdChanged } from "../../shared/state/dropdownSlice";
import { navigationRef } from "../navigation/navigationRef";

// On web, React Navigation swaps screens without the browser's own scroll-restoration
// kicking in (that only applies to real page/URL navigations), so the window keeps whatever
// scroll offset the previous screen was at. Native screens don't need this — a freshly
// pushed native-stack screen already mounts scrolled to top.
function resetWebScroll() {
  if (Platform.OS === 'web') {
    globalThis.window?.scrollTo?.(0, 0);
  }
}

function DismissDropdownOnOutsideTap({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();

  return (
    <Pressable style={{ flex: 1 }} onPress={() => dispatch(openIdChanged(null))}>
      {children}
    </Pressable>
  );
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <NavigationContainer ref={navigationRef} onStateChange={resetWebScroll}>
            <DismissDropdownOnOutsideTap>{children}</DismissDropdownOnOutsideTap>
          </NavigationContainer>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
