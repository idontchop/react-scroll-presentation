export type {
  ScrollPresentationAttributes,
  ScrollSlideAttributes,
} from "./jsx";
export { Presentation, type PresentationProps } from "./Presentation";
export {
  ConfigurableSlide,
  toSlideAttributes,
  type ConfigurableSlideProps,
  type LegacyEffectParams,
  type SlideOptionProps,
} from "./ConfigurableSlide";
export {
  PresentationContext,
  usePresentation,
  type PresentationContextValue,
  type PresentationState,
  type UsePresentationOptions,
} from "./usePresentation";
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
