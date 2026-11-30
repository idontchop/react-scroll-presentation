import {
  BOOLEAN_OPTIONS,
  MEASURED_EFFECTS,
  NUMBER_OPTIONS,
  STAGE_EFFECTS,
  isEffect,
  parseNumber,
  type SlideEffect,
  type SlideOptions,
} from "./options";

// Classes must be declarable during server rendering, where HTMLElement doesn't exist.
const Base = (
  typeof HTMLElement === "undefined" ? class {} : HTMLElement
) as typeof HTMLElement;

/** Set on the presentation while it measures the slides' unpinned positions. */
const MEASURING = "data-sp-measuring";

export interface SlideChangeDetail {
  /** The slide's `name`, or its index as a string when it has no name. */
  name: string;
  index: number;
  slide: ScrollSlideElement;
}

export type SlideChangeEvent = CustomEvent<SlideChangeDetail>;

export interface ScrollToSlideOptions {
  /** Defaults to the scroll container's CSS `scroll-behavior`. */
  behavior?: ScrollBehavior;
}

/** The name a slide is reported and found by: its `name`, or its index. */
export function slideName(slide: ScrollSlideElement, index: number): string {
  return slide.getAttribute("name") || String(index);
}

/**
 * `<scroll-slide>`: one slide of a presentation. Its `effect` attribute selects a CSS preset from
 * `styles.css`; this class only reflects options to CSS custom properties and indexes stage children.
 */
export class ScrollSlideElement extends Base {
  static get observedAttributes(): string[] {
    return ["effect", ...NUMBER_OPTIONS.map(([, attribute]) => attribute)];
  }

  #presentation: Element | null = null;
  #childList: MutationObserver | undefined;
  #childSizes: ResizeObserver | undefined;
  #indexed: HTMLElement[] = [];

  connectedCallback(): void {
    this.#syncNumbers();
    this.#syncStage();
    this.#presentation = this.closest("scroll-presentation");
    notifyPresentation(this.#presentation);
  }

  disconnectedCallback(): void {
    this.#stopStage();
    notifyPresentation(this.#presentation);
    this.#presentation = null;
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected) return;
    if (name === "effect") this.#syncStage();
    else this.#syncNumbers();
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(value: string | null) {
    setAttribute(this, "name", value);
  }

  get effect(): SlideEffect | null {
    const value = this.getAttribute("effect");
    return isEffect(value) ? value : null;
  }
  set effect(value: SlideEffect | null) {
    setAttribute(this, "effect", value);
  }

  get hold(): number | null {
    return parseNumber(this.getAttribute("hold"));
  }
  set hold(value: number | null) {
    setAttribute(this, "hold", value);
  }

  get scrollSpeed(): number | null {
    return parseNumber(this.getAttribute("scroll-speed"));
  }
  set scrollSpeed(value: number | null) {
    setAttribute(this, "scroll-speed", value);
  }

  get transitionSpeed(): number | null {
    return parseNumber(this.getAttribute("transition-speed"));
  }
  set transitionSpeed(value: number | null) {
    setAttribute(this, "transition-speed", value);
  }

  get right(): boolean {
    return this.hasAttribute("right");
  }
  set right(value: boolean) {
    this.toggleAttribute("right", Boolean(value));
  }

  get scrollViewport(): boolean {
    return this.hasAttribute("scroll-viewport");
  }
  set scrollViewport(value: boolean) {
    this.toggleAttribute("scroll-viewport", Boolean(value));
  }

  get fullScreen(): boolean {
    return this.hasAttribute("full-screen");
  }
  set fullScreen(value: boolean) {
    this.toggleAttribute("full-screen", Boolean(value));
  }

  get staticFirstChild(): boolean {
    return this.hasAttribute("static-first-child");
  }
  set staticFirstChild(value: boolean) {
    this.toggleAttribute("static-first-child", Boolean(value));
  }

  /** All options at once. Setting it only changes the options present in the given object. */
  get options(): SlideOptions {
    const options: SlideOptions = { effect: this.effect };
    for (const [property] of NUMBER_OPTIONS) options[property] = this[property];
    for (const [property] of BOOLEAN_OPTIONS)
      options[property] = this[property];
    return options;
  }
  set options(options: SlideOptions) {
    if ("effect" in options) this.effect = options.effect ?? null;
    for (const [property] of NUMBER_OPTIONS) {
      if (property in options) this[property] = options[property] ?? null;
    }
    for (const [property] of BOOLEAN_OPTIONS) {
      if (property in options) this[property] = Boolean(options[property]);
    }
  }

  /**
   * @internal Mirrors this stage slide's CSS step (--sp-active, or --sp-revealed for reveal-slide-in) onto its
   * children as `data-sp-on`. The presentation calls it while the slide is near the viewport.
   */
  syncStage(): void {
    const effect = this.effect;
    if (!effect || !STAGE_EFFECTS.includes(effect)) return;
    const style = getComputedStyle(this);
    let shown: (index: number) => boolean;
    if (effect === "reveal-slide-in") {
      const revealed =
        Number.parseFloat(style.getPropertyValue("--sp-revealed")) >= 0.5;
      shown = () => revealed;
    } else {
      const value = Math.round(
        Number.parseFloat(style.getPropertyValue("--sp-active")),
      );
      const active = Number.isNaN(value) ? -1 : value;
      const keepFirst = this.staticFirstChild;
      shown =
        effect === "transition"
          ? (index) => index === active || (keepFirst && index === 0)
          : (index) => index <= active || (keepFirst && index === 0);
    }
    this.#indexed.forEach((child, index) =>
      child.toggleAttribute("data-sp-on", shown(index)),
    );
    this.toggleAttribute("data-sp-staged", true);
  }

  #syncNumbers(): void {
    for (const [, attribute, variable] of NUMBER_OPTIONS) {
      const value = parseNumber(this.getAttribute(attribute));
      if (value === null) this.style.removeProperty(variable);
      else
        this.style.setProperty(
          variable,
          variable === "--sp-duration" ? `${value}s` : `${value}`,
        );
    }
  }

  #syncStage(): void {
    const effect = this.effect;
    if (!effect || !STAGE_EFFECTS.includes(effect)) {
      this.#stopStage();
      return;
    }
    const measured = MEASURED_EFFECTS.includes(effect);
    if (!this.#childList) {
      this.#childList = new MutationObserver(() => this.#indexChildren());
      this.#childList.observe(this, { childList: true });
    }
    if (
      measured &&
      !this.#childSizes &&
      typeof ResizeObserver !== "undefined"
    ) {
      this.#childSizes = new ResizeObserver(() => this.#measureContent());
    } else if (!measured) {
      this.#stopMeasuring();
    }
    this.#indexChildren();
  }

  #indexChildren(): void {
    const children = [...this.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    for (const child of this.#indexed) {
      if (!children.includes(child)) {
        child.style.removeProperty("--sp-index");
        child.removeAttribute("data-sp-on");
      }
    }
    children.forEach((child, index) =>
      child.style.setProperty("--sp-index", `${index}`),
    );
    this.style.setProperty("--sp-count", `${children.length}`);
    this.#indexed = children;

    if (this.#childSizes) {
      this.#childSizes.disconnect();
      for (const child of children) this.#childSizes.observe(child);
      this.#measureContent();
    }
    // New children need their state right away rather than on the next scroll.
    if (this.hasAttribute("data-sp-staged")) this.syncStage();
  }

  /** Height the children occupy; scroll-speed is measured in it unless `scroll-viewport` is set. */
  #measureContent(): void {
    let height = 0;
    for (const child of this.#indexed) {
      height = Math.max(height, child.offsetTop + child.offsetHeight);
    }
    this.style.setProperty("--sp-content-height", `${height}px`);
  }

  #stopMeasuring(): void {
    this.#childSizes?.disconnect();
    this.#childSizes = undefined;
    this.style.removeProperty("--sp-content-height");
  }

  #stopStage(): void {
    this.#childList?.disconnect();
    this.#childList = undefined;
    this.#stopMeasuring();
    for (const child of this.#indexed) {
      child.style.removeProperty("--sp-index");
      child.removeAttribute("data-sp-on");
    }
    this.#indexed = [];
    this.style.removeProperty("--sp-count");
    this.removeAttribute("data-sp-staged");
  }
}

/**
 * `<scroll-presentation>`: holds the slides, tracks which one is current, and navigates between them.
 * With `full-screen` the page scrolls; otherwise the element is its own scroll container.
 */
export class ScrollPresentationElement extends Base {
  static get observedAttributes(): string[] {
    return ["full-screen"];
  }

  #slides: ScrollSlideElement[] = [];
  /** Unpinned top of each slide, relative to the start of the presentation's scrollable content. */
  #tops: number[] = [];
  #heights: number[] = [];
  #observed = new Set<Element>();
  #current = -1;
  #reported = -1;
  #dirty = true;
  #frame = 0;
  #trailing = 0;
  #scroller: Window | HTMLElement | null = null;
  #sizes: ResizeObserver | undefined;
  #mutations: MutationObserver | undefined;

  readonly #onScroll = (): void => this.#schedule();

  connectedCallback(): void {
    this.#mutations = new MutationObserver(() => this.slidesChanged());
    this.#mutations.observe(this, { childList: true, subtree: true });
    if (typeof ResizeObserver !== "undefined") {
      this.#sizes = new ResizeObserver(() => this.slidesChanged());
    }
    this.#listen();
    // The slide in view when the presentation connects is the baseline; slidechange reports changes from it.
    this.#dirty = true;
    this.#update(false);
    this.#reported = this.#current;
    this.slidesChanged();
  }

  disconnectedCallback(): void {
    this.#unlisten();
    this.#mutations?.disconnect();
    this.#sizes?.disconnect();
    this.#observed.clear();
    this.#mutations = undefined;
    this.#sizes = undefined;
    if (this.#frame) cancelAnimationFrame(this.#frame);
    if (this.#trailing) cancelAnimationFrame(this.#trailing);
    this.#frame = 0;
    this.#trailing = 0;
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) return;
    this.#unlisten();
    this.#listen();
    this.slidesChanged();
  }

  get fullScreen(): boolean {
    return this.hasAttribute("full-screen");
  }
  set fullScreen(value: boolean) {
    this.toggleAttribute("full-screen", Boolean(value));
  }

  /** The slides of this presentation, in document order. */
  get slides(): ScrollSlideElement[] {
    this.#ensureMeasured();
    return [...this.#slides];
  }

  /** Index of the slide in view, or -1 when there are no slides. */
  get currentIndex(): number {
    this.#update(false);
    return this.#current;
  }

  /** Name of the slide in view (its index when it has no name), or "" when there are no slides. */
  get currentSlide(): string {
    const index = this.currentIndex;
    const slide = this.#slides[index];
    return slide ? slideName(slide, index) : "";
  }

  /**
   * Scrolls to a slide, given its name or index. Returns false, with a console warning, when no slide matches.
   * Pinned slides are scrolled to where they start, not where they are stuck.
   */
  scrollToSlide(
    target: string | number,
    options: ScrollToSlideOptions = {},
  ): boolean {
    this.#measure();
    const index =
      typeof target === "number"
        ? target
        : this.#slides.findIndex((slide, i) => slideName(slide, i) === target);
    const top = this.#tops[index];
    if (top === undefined) {
      console.warn(
        `<scroll-presentation>: no slide named or numbered ${JSON.stringify(target)}`,
      );
      return false;
    }
    const scroll = {
      top: this.fullScreen
        ? window.scrollY + this.getBoundingClientRect().top + top
        : top,
      behavior: options.behavior,
    };
    (this.fullScreen ? window : this).scrollTo(scroll);
    return true;
  }

  /** @internal Called by slides and observers when slides or their sizes change. */
  slidesChanged(): void {
    this.#dirty = true;
    this.#schedule();
  }

  #listen(): void {
    this.#scroller = this.fullScreen ? window : this;
    this.#scroller.addEventListener("scroll", this.#onScroll, {
      passive: true,
    });
  }

  #unlisten(): void {
    this.#scroller?.removeEventListener("scroll", this.#onScroll);
    this.#scroller = null;
  }

  #schedule(): void {
    if (this.#frame || !this.isConnected) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.#update(true);
    });
  }

  #ensureMeasured(): void {
    if (this.#dirty) this.#measure();
  }

  #measure(): void {
    this.#dirty = false;
    const slides = [...this.querySelectorAll("scroll-slide")].filter(
      (slide) => slide.closest("scroll-presentation") === this,
    );

    if (this.#sizes) {
      // Observe only new slides: every observe() call reports a size, which would trigger another measurement.
      const current = new Set<Element>([this, ...slides]);
      for (const element of this.#observed) {
        if (!current.has(element)) this.#sizes.unobserve(element);
      }
      for (const element of current) {
        if (!this.#observed.has(element)) this.#sizes.observe(element);
      }
      this.#observed = current;
    }

    // Pinned slides are translated and the header is sticky, so measure them unpinned for one layout.
    this.setAttribute(MEASURING, "");
    const box = this.getBoundingClientRect();
    const origin = this.fullScreen
      ? box.top
      : box.top + this.clientTop - this.scrollTop;
    this.#tops = slides.map(
      (slide) => slide.getBoundingClientRect().top - origin,
    );
    this.#heights = slides.map((slide) => slide.offsetHeight);
    this.removeAttribute(MEASURING);

    this.#slides = slides;
  }

  /**
   * Scroll position relative to the start of the slides. In full-screen mode it's read from the presentation's
   * box each time, so content shifting above the presentation can't make it stale.
   */
  #position(): number {
    return this.fullScreen ? -this.getBoundingClientRect().top : this.scrollTop;
  }

  /**
   * Mirrors the CSS step of stage slides near the viewport onto their children. Runs once more on the next frame,
   * because scroll timelines can lag the scroll position by a frame and the scrolling may have stopped.
   */
  #syncStages(trailing = false): void {
    const viewport = this.fullScreen ? window.innerHeight : this.clientHeight;
    const position = this.#position();
    this.#slides.forEach((slide, index) => {
      const top = this.#tops[index] ?? 0;
      const height = this.#heights[index] ?? 0;
      const near =
        top < position + 2 * viewport && top + height > position - viewport;
      if (near && typeof slide.syncStage === "function") slide.syncStage();
    });
    if (!trailing && !this.#trailing) {
      this.#trailing = requestAnimationFrame(() => {
        this.#trailing = 0;
        if (this.isConnected) this.#syncStages(true);
      });
    }
  }

  #update(report: boolean): void {
    this.#ensureMeasured();
    const position = this.#position();
    let current = this.#slides.length ? 0 : -1;
    // A pixel of tolerance so scrollToSlide lands on its target despite rounding.
    this.#tops.forEach((top, index) => {
      if (top <= position + 1) current = index;
    });
    this.#current = current;

    if (!report) return;
    this.#syncStages();
    const previous = this.#reported;
    this.#reported = current;
    const slide = this.#slides[current];
    // Without a baseline yet (no slides when it connected), the first slide in view sets one without an event.
    if (previous !== -1 && current !== previous && slide) {
      const detail: SlideChangeDetail = {
        name: slideName(slide, current),
        index: current,
        slide,
      };
      this.dispatchEvent(
        new CustomEvent("slidechange", { bubbles: true, detail }),
      );
    }
  }
}

function setAttribute(
  element: Element,
  name: string,
  value: string | number | null,
): void {
  if (value === null || value === undefined) element.removeAttribute(name);
  else element.setAttribute(name, String(value));
}

function notifyPresentation(presentation: Element | null): void {
  // The presentation may not be upgraded yet; it measures its slides when it connects.
  (
    presentation as Partial<ScrollPresentationElement> | null
  )?.slidesChanged?.();
}

/**
 * Registers `<scroll-presentation>` and `<scroll-slide>`. Safe to call more than once, during server
 * rendering (it does nothing without `customElements`), and when another copy already registered them.
 */
export function defineElements(registry?: CustomElementRegistry): void {
  const target = registry ?? globalThis.customElements;
  if (!target) return;
  if (!target.get("scroll-slide"))
    target.define("scroll-slide", ScrollSlideElement);
  if (!target.get("scroll-presentation")) {
    target.define("scroll-presentation", ScrollPresentationElement);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "scroll-presentation": ScrollPresentationElement;
    "scroll-slide": ScrollSlideElement;
  }
  interface HTMLElementEventMap {
    slidechange: SlideChangeEvent;
  }
}
