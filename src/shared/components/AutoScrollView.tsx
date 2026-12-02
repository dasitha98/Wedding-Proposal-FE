import { createContext, useContext, useRef } from 'react';
import type { NativeSyntheticEvent, NativeScrollEvent, ScrollViewProps, View } from 'react-native';
import { Dimensions, ScrollView } from 'react-native';

type ScrollToCenter = (node: View) => void;

const AutoScrollContext = createContext<ScrollToCenter | null>(null);

/** Returns a function that scrolls the nearest ancestor `AutoScrollView` so the given node is vertically centered, or null if not inside one. */
export function useAutoScrollToCenter() {
  return useContext(AutoScrollContext);
}

/** Drop-in `ScrollView` replacement that lets descendants (e.g. dropdown fields) center themselves in the viewport when opened. */
export function AutoScrollView({ children, onScroll, ...props }: ScrollViewProps) {
  const scrollRef = useRef<ScrollView>(null);
  const offsetRef = useRef(0);

  const scrollToCenter: ScrollToCenter = (node) => {
    node.measureInWindow((x, y, width, height) => {
      const screenHeight = Dimensions.get('window').height;
      const delta = y + height / 2 - screenHeight / 2;
      if (Math.abs(delta) < 8) return;
      scrollRef.current?.scrollTo({ y: Math.max(0, offsetRef.current + delta), animated: true });
    });
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetRef.current = event.nativeEvent.contentOffset.y;
    onScroll?.(event);
  };

  return (
    <AutoScrollContext.Provider value={scrollToCenter}>
      <ScrollView ref={scrollRef} onScroll={handleScroll} scrollEventThrottle={16} {...props}>
        {children}
      </ScrollView>
    </AutoScrollContext.Provider>
  );
}
