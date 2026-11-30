/** Effects a `<scroll-slide>` can use, selected with its `effect` attribute. */
export const EFFECTS = [
  "fade-out",
  "slide-in",
  "slide-out",
  "slide-me",
  "header",
  "transition",
  "alternate-slide-in",
  "reveal-slide-in",
] as const;

export type SlideEffect = (typeof EFFECTS)[number];

/** Options of a `<scroll-slide>`. Each one is also an attribute (kebab-case) and an element property. */
export interface SlideOptions {
  /** Effect preset. Unknown or missing effects render a plain slide. */
  effect?: SlideEffect | null;
  /** Viewport heights the slide stays pinned (fade-out, slide-in, slide-out, slide-me). */
  hold?: number | null;
  /** Slide from (or out to) the right instead of the left (slide-in, slide-out, slide-me, reveal-slide-in). */
  right?: boolean;
  /** How far the reader scrolls to play through all children, in viewports or content heights (transition, alternate-slide-in). */
  scrollSpeed?: number | null;
  /** Measure `scrollSpeed` in viewport heights instead of the slide's content height. */
  scrollViewport?: boolean;
  /** Make the stage fill the viewport (transition, alternate-slide-in). */
  fullScreen?: boolean;
  /** Keep the first child shown; only the other children animate (transition, alternate-slide-in). */
  staticFirstChild?: boolean;
  /** Duration in seconds of time-based child animations (transition, alternate-slide-in, reveal-slide-in). */
  transitionSpeed?: number | null;
}

/** Numeric options: property name, attribute name and the CSS custom property the element sets. */
export const NUMBER_OPTIONS = [
  ["hold", "hold", "--sp-hold"],
  ["scrollSpeed", "scroll-speed", "--sp-speed"],
  ["transitionSpeed", "transition-speed", "--sp-duration"],
] as const;

/** Boolean options: property name and attribute name. CSS selects on these attributes directly. */
export const BOOLEAN_OPTIONS = [
  ["right", "right"],
  ["scrollViewport", "scroll-viewport"],
  ["fullScreen", "full-screen"],
  ["staticFirstChild", "static-first-child"],
] as const;

/** Effects whose children are laid out as a stage and need `--sp-index` / `--sp-count`. */
export const STAGE_EFFECTS: readonly SlideEffect[] = [
  "transition",
  "alternate-slide-in",
  "reveal-slide-in",
];

/** Stage effects whose scroll length depends on the measured content height. */
export const MEASURED_EFFECTS: readonly SlideEffect[] = [
  "transition",
  "alternate-slide-in",
];

export function isEffect(value: unknown): value is SlideEffect {
  return (
    typeof value === "string" && (EFFECTS as readonly string[]).includes(value)
  );
}

/** Parses a numeric attribute. Returns null for missing, empty, non-finite or negative values. */
export function parseNumber(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}
