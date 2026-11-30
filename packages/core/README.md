# @scroll-presentation/core

Presentations advanced by scrolling, as two framework-free web components: `<scroll-presentation>` and
`<scroll-slide>`. Effects are CSS scroll-driven animations, so they run off the main thread, and the elements
only add what CSS can't do: tracking the current slide, navigating to a slide, and measuring content.

Using React, Vue or Angular? Install the connector instead; it depends on this package:
[`react-scroll-presentation`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/react#readme), [`vue-scroll-presentation`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/vue#readme) or
[`ng-scroll-presentation`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/angular#readme).

```sh
npm install @scroll-presentation/core
```

## Getting started

Load the stylesheet, register the elements once, and write slides in plain HTML:

```html
<scroll-presentation full-screen>
  <scroll-slide name="Intro" effect="fade-out">
    <section class="panel"><h1>Hello</h1></section>
  </scroll-slide>
  <scroll-slide
    name="Stages"
    effect="transition"
    scroll-viewport
    scroll-speed="4"
    full-screen
  >
    <section class="panel">One</section>
    <section class="panel">Two</section>
  </scroll-slide>
  <scroll-slide name="Outro">
    <section class="panel"><h1>Bye</h1></section>
  </scroll-slide>
</scroll-presentation>

<script type="module">
  import { defineElements } from "@scroll-presentation/core";
  import "@scroll-presentation/core/styles.css"; // or <link rel="stylesheet"> to dist/styles.css

  defineElements();

  const presentation = document.querySelector("scroll-presentation");
  presentation.addEventListener("slidechange", (event) =>
    console.log(event.detail.name),
  );
  presentation.scrollToSlide("Stages");
</script>
```

[`examples/vanilla`](https://github.com/idontchop/react-scroll-presentation/tree/main/examples/vanilla) is a complete page with every effect.

## `<scroll-presentation>`

Holds the slides. With `full-screen`, the page scrolls and the slides use the viewport. Without it, the element
is its own scroll container, 100vh tall by default; give it any height you like.

| Attribute / property         | Description                                         |
| ---------------------------- | --------------------------------------------------- |
| `full-screen` / `fullScreen` | Use the page's scroll instead of the element's own. |

| Read-only property | Description                                                                    |
| ------------------ | ------------------------------------------------------------------------------ |
| `currentSlide`     | Name of the slide in view, or its index (as a string) when it has no `name`.   |
| `currentIndex`     | Index of the slide in view, or -1 when there are no slides.                    |
| `slides`           | The presentation's `<scroll-slide>` elements, in order (nested ones excluded). |

| Method                                 | Description                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `scrollToSlide(nameOrIndex, options?)` | Scrolls to where a slide starts. `options.behavior` is a `ScrollBehavior`. Returns `false`, with a console warning, when no slide matches. |

| Event         | Description                                                                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slidechange` | Fired (bubbling) when the slide in view changes, with `event.detail` = `{ name, index, slide }`. Not fired for the slide in view when it connects. |

The current slide is the last one whose top has reached the top of the scrollport.

## `<scroll-slide>`

One slide. Its children are yours: the element never clones, wraps or moves them, and uses no shadow DOM, so
your styles apply as usual.

| Attribute            | Property           | Type    | Used by                                                            |
| -------------------- | ------------------ | ------- | ------------------------------------------------------------------ |
| `name`               | `name`             | string  | `currentSlide`, `scrollToSlide`, `slidechange`                     |
| `effect`             | `effect`           | string  | See [Effects](#effects). Missing or unknown: a plain slide.        |
| `hold`               | `hold`             | number  | fade-out, slide-in, slide-out, slide-me                            |
| `right`              | `right`            | boolean | slide-in, slide-out, slide-me, alternate-slide-in, reveal-slide-in |
| `scroll-speed`       | `scrollSpeed`      | number  | transition, alternate-slide-in                                     |
| `scroll-viewport`    | `scrollViewport`   | boolean | transition, alternate-slide-in                                     |
| `full-screen`        | `fullScreen`       | boolean | transition, alternate-slide-in                                     |
| `static-first-child` | `staticFirstChild` | boolean | transition, alternate-slide-in                                     |
| `transition-speed`   | `transitionSpeed`  | number  | transition, alternate-slide-in, reveal-slide-in (seconds)          |

Every option is both an attribute and a property; properties reflect to attributes. The `options` property reads
or sets several at once (`slide.options = { effect: "slide-in", hold: 2 }` only changes the keys you pass).

Use `name`, not `title`: `title` is a global HTML attribute and shows a tooltip.

## Effects

"Viewport" below means the scrollport's height: the window's with `full-screen`, otherwise the presentation's.
Pinned slides stay at the top of the scrollport while you scroll; later slides scroll over them.

### `fade-out`

Pinned for `hold` viewports of scrolling (default 1), fading out while the next slide scrolls over it.
The slide is `hold` viewports tall.

### `slide-in`

Slides in from the left (`right`: from the right) during its first viewport of pinned scrolling, then stays
pinned until the next slide has scrolled over it. The slide is `hold + 1` viewports tall (`hold` defaults to 1).

### `slide-out`

Pinned for `hold` viewports (default 1), then slides out to the left (`right`: to the right) while the next slide
scrolls in. The slide is `hold` viewports tall.

### `slide-me`

Moves in sideways with the scroll as it rises into view, and is in place by the time it reaches the middle of
the viewport. It isn't pinned and keeps its own height. With `hold` greater than 0 it behaves like `slide-in`.

### `header`

Sticks to the top of the scrollport above every later slide, without taking up space. Set
`--sp-header-z-index` (default 100) if your own content needs to stack above or below it. This is the one effect
that also works in browsers without scroll-driven animations.

### `transition`

The children share one spot (a stage) and fill its width. While the slide is pinned, scrolling steps through them
and each step cross-fades to the next child over `transition-speed` seconds (default 1).

- `scroll-speed` (default 1): how far you scroll to step through all children, in units of the stage's content
  height, or of the viewport with `scroll-viewport`.
- `full-screen`: each child is at least one viewport tall.
- `static-first-child`: the first child stays shown underneath the others.

The slide is the stage height plus the scroll distance tall; after the last step it scrolls away normally.

### `alternate-slide-in`

Like `transition`, but the children stay stacked and slide in one per step (from the left, or from the right with
`right`), each over `transition-speed` seconds. With `full-screen`, the children share one viewport's height.
`static-first-child` shows the first child from the start.

### `reveal-slide-in`

As the slide scrolls halfway into view, its children slide in one after another, each over `transition-speed`
seconds (default 1) and `--sp-stagger` (default 0.1s) after the previous one. Scrolling back up reverses it.
It adds no extra scrolling.

## Browser support

The effects need CSS scroll-driven animations: Chrome and Edge 115+, Safari 26+ and Firefox 159+. The core's
tests run in Chromium, Firefox and WebKit.

- **Older browsers** get a static layout: every slide and child shows in normal flow, without pinning or effects.
  The header still sticks, and navigation and `slidechange` still work.
- **`prefers-reduced-motion: reduce`** gets the same static layout.

## How it works

- Each slide is a [view timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/view-timeline) named
  `--sp-slide`. Effects are keyframe animations on that timeline, placed with `animation-range` offsets measured
  from `cover 0%`.
- Pinned slides aren't `position: sticky` (a sticky box can only move inside its parent). Instead a scroll-linked
  `translate` moves the slide down exactly as fast as you scroll, for as long as it is pinned.
- Stage effects animate a registered custom property (`--sp-active`, `--sp-revealed`) with the scroll. The
  elements mirror each step onto the children as a `data-sp-on` attribute, which starts an ordinary CSS
  transition, so the scroll position triggers time-based animations.
- The JavaScript tracks the current slide and dispatches `slidechange` from a passive scroll listener throttled to
  one update per frame; it never writes styles there. It sets `--sp-index` / `--sp-count` on stage children,
  measures stage content with `ResizeObserver`, reflects numeric options to custom properties, and disconnects its
  observers in `disconnectedCallback`.
- `defineElements()` does nothing without `customElements` (server rendering) and skips tags that are already
  defined, so it is safe to call more than once, or from two copies of the package.

## Styling and extending

All styles are in the `scroll-presentation` [cascade layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer),
so any style of yours that isn't in a layer overrides them, whatever its specificity.

| Custom property       | Set on                  | Default                           | Description                                      |
| --------------------- | ----------------------- | --------------------------------- | ------------------------------------------------ |
| `--sp-viewport`       | `<scroll-presentation>` | `100vh` (full-screen) or `100cqh` | The viewport height effects are measured in.     |
| `--sp-header-z-index` | header slide            | `100`                             | Stacking of `effect="header"`.                   |
| `--sp-stagger`        | reveal slide            | `0.1s`                            | Delay between children of `reveal-slide-in`.     |
| `--sp-hold`           | slide                   | per effect                        | Default `hold` for slides without the attribute. |
| `--sp-speed`          | slide                   | `1`                               | Default `scroll-speed`.                          |
| `--sp-duration`       | slide                   | `1s`                              | Default `transition-speed`, as a time.           |

For example, `scroll-presentation { --sp-viewport: 100svh; }` measures holds in the small viewport on mobile.

A custom effect is a CSS preset on the slide's timeline:

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    scroll-slide[effect="zoom"] {
      animation: zoom-in linear both;
      animation-timeline: --sp-slide;
      animation-range: entry 0% cover 50%;
    }
  }
}
@keyframes zoom-in {
  from {
    scale: 0.6;
    opacity: 0;
  }
}
```

TypeScript only knows the built-in effect names, so set custom ones with `setAttribute("effect", "zoom")`.

## Known limitations

- Pinned slides have a fixed height (`fade-out` and `slide-out`: `hold` viewports; `slide-in`: `hold + 1`).
  Content taller than that runs underneath the next slide.
- Later slides paint over pinned ones; give a slide a background if earlier slides shouldn't show through it.
- iOS and Android resize `100vh` as the toolbars show and hide. Set `--sp-viewport: 100svh` to keep holds stable.
- A presentation without `full-screen` is its own scroll container; nesting it in other scrolling containers works,
  but its effects follow its own scroll, not the page's.
- Server-rendered pages show the layout and scroll effects before JavaScript loads (numeric options need
  typed `attr()` until then), but not navigation, `slidechange`, or stage steps: until the elements upgrade, every
  stage child counts as the first.

## License

[MIT](./LICENSE)
