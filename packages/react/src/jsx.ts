import type { DetailedHTMLProps, HTMLAttributes } from "react";
import type {
  ScrollPresentationElement,
  ScrollSlideElement,
  SlideChangeEvent,
  SlideEffect,
} from "@scroll-presentation/core";

type Boolish = boolean | "" | undefined;
type Numberish = number | `${number}` | undefined;

/** JSX attributes of `<scroll-presentation>`. */
export interface ScrollPresentationAttributes extends DetailedHTMLProps<
  HTMLAttributes<ScrollPresentationElement>,
  ScrollPresentationElement
> {
  "full-screen"?: Boolish;
  /** React 19 listens for the element's `slidechange` event through this prop. */
  onslidechange?: (event: SlideChangeEvent) => void;
}

/** JSX attributes of `<scroll-slide>`. Prefer `name` over `title`, which shows a browser tooltip. */
export interface ScrollSlideAttributes extends DetailedHTMLProps<
  HTMLAttributes<ScrollSlideElement>,
  ScrollSlideElement
> {
  name?: string;
  effect?: SlideEffect;
  hold?: Numberish;
  right?: Boolish;
  "scroll-speed"?: Numberish;
  "scroll-viewport"?: Boolish;
  "full-screen"?: Boolish;
  "static-first-child"?: Boolish;
  "transition-speed"?: Numberish;
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "scroll-presentation": ScrollPresentationAttributes;
      "scroll-slide": ScrollSlideAttributes;
    }
  }
}
