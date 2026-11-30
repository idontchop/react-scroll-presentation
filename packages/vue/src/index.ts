import { readonly, ref, watch, type Plugin, type Ref } from "vue";
import {
  defineElements,
  type ScrollPresentationElement,
  type ScrollToSlideOptions,
  type SlideChangeDetail,
} from "@scroll-presentation/core";

export * from "./types.js";
export {
  EFFECTS,
  ScrollPresentationElement,
  ScrollSlideElement,
  defineElements,
  isEffect,
  type ScrollToSlideOptions,
  type SlideChangeDetail,
  type SlideChangeEvent,
  type SlideEffect,
  type SlideOptions,
} from "@scroll-presentation/core";

/** The tags the core defines. */
export const TAGS = ["scroll-presentation", "scroll-slide"] as const;

/**
 * Tells Vue's template compiler that the core's tags are custom elements, not components:
 * `vue({ template: { compilerOptions: { isCustomElement } } })`. Other custom elements are left alone.
 */
export function isCustomElement(tag: string): boolean {
  return (TAGS as readonly string[]).includes(tag);
}

/** Registers the custom elements: `app.use(ScrollPresentation)`. */
export const ScrollPresentation: Plugin = {
  install() {
    defineElements();
  },
};

export interface UsePresentationOptions {
  /** Called with the new slide whenever the slide in view changes. */
  onSlideChange?: (detail: SlideChangeDetail) => void;
}

export interface PresentationState {
  /** Name of the slide in view (its index when unnamed), or "" before the element mounts. */
  currentSlide: Readonly<Ref<string>>;
  /** Index of the slide in view, or -1 before the element mounts. */
  currentIndex: Readonly<Ref<number>>;
  /** Scrolls to a slide by name or index. Returns false when no slide matches. */
  scrollToSlide: (
    target: string | number,
    options?: ScrollToSlideOptions,
  ) => boolean;
}

/**
 * Tracks a `<scroll-presentation>` through a template ref:
 * `const { currentSlide, scrollToSlide } = usePresentation(useTemplateRef("deck"))`.
 */
export function usePresentation(
  target: Readonly<Ref<ScrollPresentationElement | null | undefined>>,
  options: UsePresentationOptions = {},
): PresentationState {
  const currentSlide = ref("");
  const currentIndex = ref(-1);

  watch(
    target,
    (element, _previous, onCleanup) => {
      if (!element) return;
      defineElements();
      currentSlide.value = element.currentSlide;
      currentIndex.value = element.currentIndex;
      const listener = ({ detail }: CustomEvent<SlideChangeDetail>) => {
        currentSlide.value = detail.name;
        currentIndex.value = detail.index;
        options.onSlideChange?.(detail);
      };
      element.addEventListener("slidechange", listener);
      onCleanup(() => element.removeEventListener("slidechange", listener));
    },
    { immediate: true, flush: "post" },
  );

  return {
    currentSlide: readonly(currentSlide),
    currentIndex: readonly(currentIndex),
    scrollToSlide: (slide, scrollOptions) =>
      target.value?.scrollToSlide(slide, scrollOptions) ?? false,
  };
}
