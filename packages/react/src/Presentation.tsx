import {
  useCallback,
  useMemo,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import {
  defineElements,
  type ScrollPresentationElement,
  type SlideChangeDetail,
} from "@scroll-presentation/core";
import { PresentationContext, usePresentation } from "./usePresentation";

export interface PresentationProps extends Omit<
  HTMLAttributes<ScrollPresentationElement>,
  "children"
> {
  /** Use the page's scroll. Without it, the presentation is its own scroll container (100vh tall by default). */
  fullScreen?: boolean;
  /** Called whenever the slide in view changes. */
  onSlideChange?: (detail: SlideChangeDetail) => void;
  ref?: Ref<ScrollPresentationElement>;
  children?: ReactNode;
}

/**
 * Renders `<scroll-presentation>` and provides `PresentationContext` (`usePresentation()`) to its slides.
 */
export function Presentation({
  fullScreen,
  onSlideChange,
  ref,
  children,
  ...rest
}: PresentationProps) {
  defineElements();
  const element = useRef<ScrollPresentationElement>(null);
  const state = usePresentation(element, { onSlideChange });

  const setRef = useCallback(
    (node: ScrollPresentationElement | null) => {
      element.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );

  const context = useMemo(
    () => ({
      ...state,
      current: state.currentSlide,
      setScrollToSlide: state.scrollToSlide,
    }),
    [state],
  );

  return (
    <PresentationContext value={context}>
      <scroll-presentation
        ref={setRef}
        full-screen={fullScreen || undefined}
        {...rest}
      >
        {children}
      </scroll-presentation>
    </PresentationContext>
  );
}
