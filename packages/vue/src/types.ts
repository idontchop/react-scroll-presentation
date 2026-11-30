import type { DefineComponent, EmitsOptions, HTMLAttributes } from "vue";
import type { SlideChangeEvent, SlideEffect } from "@scroll-presentation/core";

type Booleanish = boolean | "true" | "false" | "";
type Numberish = number | string;

/** Template attributes of `<scroll-presentation>`. Listen with `@slidechange`. */
export interface ScrollPresentationAttributes extends HTMLAttributes {
  "full-screen"?: Booleanish;
}

/** Template attributes of `<scroll-slide>`. Prefer `name` over `title`, which shows a browser tooltip. */
export interface ScrollSlideAttributes extends HTMLAttributes {
  name?: string;
  effect?: SlideEffect;
  hold?: Numberish;
  right?: Booleanish;
  "scroll-speed"?: Numberish;
  "scroll-viewport"?: Booleanish;
  "full-screen"?: Booleanish;
  "static-first-child"?: Booleanish;
  "transition-speed"?: Numberish;
}

export type ScrollPresentationEvents = {
  slidechange: (event: SlideChangeEvent) => void;
};

/** Describes a custom element to Vue's template type-checker (Vue's recommended pattern for web components). */
/* eslint-disable @typescript-eslint/no-empty-object-type -- DefineComponent's option slots require `{}` */
type CustomElement<
  Attributes,
  Events extends EmitsOptions = {},
> = DefineComponent<Attributes, {}, {}, {}, {}, {}, {}, Events>;
/* eslint-enable @typescript-eslint/no-empty-object-type */

declare module "vue" {
  interface GlobalComponents {
    "scroll-presentation": CustomElement<
      ScrollPresentationAttributes,
      ScrollPresentationEvents
    >;
    "scroll-slide": CustomElement<ScrollSlideAttributes>;
  }
}
