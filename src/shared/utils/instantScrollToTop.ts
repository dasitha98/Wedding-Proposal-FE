/**
 * Jumps a ScrollView/FlatList straight to the top with no visible animation, on every
 * platform. `scrollTo({ animated: false })`/`scrollToOffset({ animated: false })` alone still
 * render a brief smooth scroll on web (react-native-web goes through the DOM's default
 * scroll-behavior), so on web this reaches into the underlying DOM node and sets
 * `behavior: 'auto'` explicitly instead.
 */
interface ScrollableRef {
  getScrollableNode?: () => { scrollTo: (options: { top: number; left: number; behavior: ScrollBehavior }) => void } | null;
  scrollToOffset?: (params: { offset: number; animated: boolean }) => void;
  scrollTo?: (params: { y: number; animated: boolean }) => void;
}

export function instantScrollToTop(ref: ScrollableRef | null): void {
  if (!ref) return;

  const domNode = ref.getScrollableNode?.();
  if (domNode && typeof domNode.scrollTo === 'function') {
    domNode.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return;
  }

  ref.scrollToOffset?.({ offset: 0, animated: false });
  ref.scrollTo?.({ y: 0, animated: false });
}
