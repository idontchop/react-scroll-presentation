import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  defineElements,
  type ScrollPresentationElement,
  type ScrollToSlideOptions,
  type SlideChangeDetail,
} from "@scroll-presentation/core";

export interface PresentationState {
  /** Name of the slide in view (its index when unnamed), or "" before the presentation mounts. */
  currentSlide: string;
  /** Index of the slide in view, or -1 before the presentation mounts. */
  currentIndex: number;
  /** Scrolls to a slide by name or index. Returns false when no slide matches. */
  scrollToSlide: (
    target: string | number,
    options?: ScrollToSlideOptions,
  ) => boolean;
}

/** The context `<Presentation>` provides. `current` and `setScrollToSlide` keep the 0.x names working. */
export interface PresentationContextValue extends PresentationState {
  /** @deprecated Use `currentSlide`. */
  current: string;
  /** @deprecated Use `scrollToSlide`. */
  setScrollToSlide: (target: string | number) => void;
}

const noPresentation = () => false;

export const PresentationContext = createContext<PresentationContextValue>({
  currentSlide: "",
  currentIndex: -1,
  scrollToSlide: noPresentation,
  current: "",
  setScrollToSlide: noPresentation,
});

export interface UsePresentationOptions {
  /** Called with the new slide whenever the slide in view changes. */
  onSlideChange?: (detail: SlideChangeDetail) => void;
}

/**
 * The current slide and navigation of a presentation.
 *
 * - Inside `<Presentation>`, call it without arguments to read the presentation's context.
 * - With a ref to a `<scroll-presentation>` element you render yourself, it tracks that element.
 */
export function usePresentation(): PresentationContextValue;
export function usePresentation(
  ref: RefObject<ScrollPresentationElement | null>,
  options?: UsePresentationOptions,
): PresentationState;
export function usePresentation(
  ref?: RefObject<ScrollPresentationElement | null>,
  options: UsePresentationOptions = {},
): PresentationState {
  const context = useContext(PresentationContext);
  const tracked = useTrackedPresentation(ref, options.onSlideChange);
  return ref ? tracked : context;
}

function useTrackedPresentation(
  ref: RefObject<ScrollPresentationElement | null> | undefined,
  onSlideChange: UsePresentationOptions["onSlideChange"],
): PresentationState {
  const [slide, setSlide] = useState({ name: "", index: -1 });
  const callback = useRef(onSlideChange);

  useEffect(() => {
    callback.current = onSlideChange;
  });

  useEffect(() => {
    const element = ref?.current;
    if (!element) return;
    defineElements();
    setSlide({ name: element.currentSlide, index: element.currentIndex });
    const listener = ({ detail }: CustomEvent<SlideChangeDetail>) => {
      setSlide({ name: detail.name, index: detail.index });
      callback.current?.(detail);
    };
    element.addEventListener("slidechange", listener);
    return () => element.removeEventListener("slidechange", listener);
  }, [ref]);

  const scrollToSlide = useCallback(
    (target: string | number, options?: ScrollToSlideOptions) =>
      ref?.current?.scrollToSlide(target, options) ?? false,
    [ref],
  );

  return useMemo(
    () => ({
      currentSlide: slide.name,
      currentIndex: slide.index,
      scrollToSlide,
    }),
    [slide, scrollToSlide],
  );
}
