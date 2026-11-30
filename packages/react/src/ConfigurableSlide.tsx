import {
  Fragment,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import type {
  ScrollSlideElement,
  SlideEffect,
} from "@scroll-presentation/core";
import type { ScrollSlideAttributes } from "./jsx";

/** Options for one effect, as the 0.x object props took them (`fadeOut={{ hold: 2 }}`). */
export interface LegacyEffectParams {
  hold?: number;
  right?: boolean;
  scrollSpeed?: number;
  scrollViewport?: boolean;
  /** @deprecated 0.x spelling of `scrollViewport`. */
  scrollViewPort?: boolean;
  fullScreen?: boolean;
  staticFirstChild?: boolean;
  transitionSpeed?: number;
  /** Background image URL, centered and contained like 0.x did. */
  background?: string;
}

type LegacyEffect = boolean | LegacyEffectParams;

export interface SlideOptionProps {
  /** Effect preset. Takes precedence over the 0.x effect props. */
  effect?: SlideEffect;
  hold?: number;
  right?: boolean;
  scrollSpeed?: number;
  scrollViewport?: boolean;
  fullScreen?: boolean;
  staticFirstChild?: boolean;
  transitionSpeed?: number;
}

export interface ConfigurableSlideProps
  extends
    Omit<HTMLAttributes<ScrollSlideElement>, "title" | "children">,
    SlideOptionProps {
  /** Name used by `currentSlide`, `scrollToSlide` and `slidechange`. */
  name?: string;
  /** @deprecated Use `name`; `title` would also show a browser tooltip. */
  title?: string;
  /**
   * `true` makes this slide the sticky header. 0.x also accepted an element here, rendered as a sticky
   * header in front of the slide; that still works by rendering a separate header slide first.
   */
  header?: boolean | ReactNode;
  fadeOut?: LegacyEffect;
  slideIn?: LegacyEffect;
  slideOut?: LegacyEffect;
  slideMe?: LegacyEffect;
  transition?: LegacyEffect;
  alternateSlideIn?: LegacyEffect;
  revealSlideIn?: LegacyEffect;
  ref?: Ref<ScrollSlideElement>;
  children?: ReactNode;
}

/**
 * The 0.x effect props in precedence order. 0.x merged several effects depending on prop order; now the first
 * one set here wins (a console warning lists the ignored ones).
 */
const LEGACY_EFFECTS = [
  ["transition", "transition"],
  ["alternateSlideIn", "alternate-slide-in"],
  ["revealSlideIn", "reveal-slide-in"],
  ["slideIn", "slide-in"],
  ["slideOut", "slide-out"],
  ["slideMe", "slide-me"],
  ["fadeOut", "fade-out"],
] as const satisfies readonly (readonly [
  keyof ConfigurableSlideProps,
  SlideEffect,
])[];

/**
 * Maps `ConfigurableSlide` props to `<scroll-slide>` attributes. Exported for tests and custom wrappers.
 */
export function toSlideAttributes(
  props: ConfigurableSlideProps,
): ScrollSlideAttributes {
  const {
    effect,
    name,
    title,
    header,
    hold,
    right,
    scrollSpeed,
    scrollViewport,
    fullScreen,
    staticFirstChild,
    transitionSpeed,
    ref,
    style,
    children,
    ...rest
  } = props;
  const html: Record<string, unknown> = { ...rest };
  for (const [prop] of LEGACY_EFFECTS) delete html[prop];

  const legacy = LEGACY_EFFECTS.filter(([prop]) => Boolean(props[prop]));
  const explicit = Boolean(effect) || header === true;
  const ignored = explicit ? legacy : legacy.slice(1);
  if (ignored.length) {
    console.warn(
      `<ConfigurableSlide>: only one effect applies; ignoring ${ignored.map(([prop]) => prop).join(", ")}.`,
    );
  }

  const [legacyProp, legacyEffect] = legacy[0] ?? [];
  const params = explicit
    ? {}
    : paramsOf(legacyProp ? props[legacyProp] : undefined);
  const chosen = effect ?? (header === true ? "header" : legacyEffect);
  const option = <K extends keyof LegacyEffectParams>(
    own: LegacyEffectParams[K],
    key: K,
  ) => own ?? params[key];

  const background = params.background;
  return {
    ...(html as HTMLAttributes<ScrollSlideElement>),
    ref,
    name: name ?? title,
    effect: chosen,
    hold: option(hold, "hold"),
    right: option(right, "right") || undefined,
    "scroll-speed": option(scrollSpeed, "scrollSpeed"),
    "scroll-viewport":
      (scrollViewport ?? params.scrollViewport ?? params.scrollViewPort) ||
      undefined,
    "full-screen": option(fullScreen, "fullScreen") || undefined,
    "static-first-child":
      option(staticFirstChild, "staticFirstChild") || undefined,
    "transition-speed": option(transitionSpeed, "transitionSpeed"),
    style: background ? { ...backgroundStyle(background), ...style } : style,
    children,
  };
}

function paramsOf(value: LegacyEffect | undefined): LegacyEffectParams {
  return typeof value === "object" && value !== null ? value : {};
}

function backgroundStyle(url: string): CSSProperties {
  return {
    backgroundImage: `url(${JSON.stringify(url)})`,
    backgroundPosition: "center",
    backgroundSize: "contain",
    backgroundRepeat: "no-repeat",
  };
}

/**
 * A `<scroll-slide>` configured with props. Accepts both the new options (`effect="fade-out" hold={2}`) and the
 * 0.x effect props (`fadeOut={{ hold: 2 }}`, `transition={{ scrollViewPort: true, scrollSpeed: 6 }}`).
 */
export function ConfigurableSlide(props: ConfigurableSlideProps) {
  const slide = <scroll-slide {...toSlideAttributes(props)} />;
  const { header } = props;
  if (
    header === undefined ||
    typeof header === "boolean" ||
    !isRenderable(header)
  )
    return slide;
  return (
    <Fragment>
      <scroll-slide effect="header">{header}</scroll-slide>
      {slide}
    </Fragment>
  );
}

function isRenderable(node: ReactNode): boolean {
  return (
    isValidElement(node) ||
    typeof node === "string" ||
    typeof node === "number" ||
    Array.isArray(node)
  );
}
