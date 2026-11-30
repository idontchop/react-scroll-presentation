import {
  Directive,
  ElementRef,
  EventEmitter,
  Output,
  afterNextRender,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
  signal,
  type EnvironmentProviders,
} from "@angular/core";
import {
  defineElements,
  type ScrollPresentationElement,
  type ScrollToSlideOptions,
  type SlideChangeDetail,
  type SlideChangeEvent,
} from "@scroll-presentation/core";

/**
 * Registers `<scroll-presentation>` and `<scroll-slide>` when the app starts:
 * `bootstrapApplication(App, { providers: [provideScrollPresentation()] })`.
 * Components that use the tags also need `schemas: [CUSTOM_ELEMENTS_SCHEMA]`.
 */
export function provideScrollPresentation(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => defineElements()),
  ]);
}

/**
 * Applies to every `<scroll-presentation>` in a component that imports it. Exported as `scrollPresentation`:
 *
 * ```html
 * <scroll-presentation #deck="scrollPresentation" (slideChange)="log($event)">
 *   <button (click)="deck.scrollToSlide('Intro')">{{ deck.currentSlide() }}</button>
 * </scroll-presentation>
 * ```
 */
@Directive({
  selector: "scroll-presentation",
  exportAs: "scrollPresentation",
  host: { "(slidechange)": "handleSlideChange($event)" },
})
export class ScrollPresentationDirective {
  readonly #element =
    inject<ElementRef<ScrollPresentationElement>>(ElementRef).nativeElement;
  readonly #currentSlide = signal("");
  readonly #currentIndex = signal(-1);

  /** Name of the slide in view (its index when unnamed), or "" before the first render. */
  readonly currentSlide = this.#currentSlide.asReadonly();
  /** Index of the slide in view, or -1 before the first render. */
  readonly currentIndex = this.#currentIndex.asReadonly();
  /**
   * Emits whenever the slide in view changes. A decorator output rather than `output()`, so it also works
   * in JIT-compiled apps and tests, which don't run the compiler transform that registers `output()` fields.
   */
  @Output() readonly slideChange = new EventEmitter<SlideChangeDetail>();

  constructor() {
    defineElements();
    afterNextRender(() => {
      this.#currentSlide.set(this.#element.currentSlide);
      this.#currentIndex.set(this.#element.currentIndex);
    });
  }

  /** Scrolls to a slide by name or index. Returns false when no slide matches. */
  scrollToSlide(
    target: string | number,
    options?: ScrollToSlideOptions,
  ): boolean {
    return this.#element.scrollToSlide?.(target, options) ?? false;
  }

  protected handleSlideChange(event: Event): void {
    const { detail } = event as SlideChangeEvent;
    this.#currentSlide.set(detail.name);
    this.#currentIndex.set(detail.index);
    this.slideChange.emit(detail);
  }
}
