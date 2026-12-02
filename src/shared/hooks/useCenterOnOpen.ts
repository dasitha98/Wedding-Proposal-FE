import { useEffect, useRef } from 'react';
import type { View } from 'react-native';

import { useAutoScrollToCenter } from '../components/AutoScrollView';

/** While `isOpen` is true, scrolls the nearest ancestor `AutoScrollView` so the returned ref's node is centered. Attach the ref to the field's outer container. */
export function useCenterOnOpen(isOpen: boolean) {
  const containerRef = useRef<View>(null);
  const scrollToCenter = useAutoScrollToCenter();

  useEffect(() => {
    if (!isOpen || !scrollToCenter) return;
    // Deferred so the just-expanded panel has laid out before we measure the container's height.
    const timer = setTimeout(() => {
      if (containerRef.current) scrollToCenter(containerRef.current);
    }, 60);
    return () => clearTimeout(timer);
  }, [isOpen, scrollToCenter]);

  return containerRef;
}
