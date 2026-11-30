# scroll-presentation

Presentations advanced by scrolling. Slides are plain HTML (or React, Vue or Angular) inside two web components,
`<scroll-presentation>` and `<scroll-slide>`; their effects are CSS scroll-driven animations, so nothing restyles
on every scroll event.

**[Demos and Storybook](https://idontchop.github.io/react-scroll-presentation/)**

| Package                                              | Install it for            |
| ---------------------------------------------------- | ------------------------- |
| [`react-scroll-presentation`](packages/react#readme) | React 19                  |
| [`vue-scroll-presentation`](packages/vue#readme)     | Vue 3.5+                  |
| [`ng-scroll-presentation`](packages/angular#readme)  | Angular 21+               |
| [`@scroll-presentation/core`](packages/core#readme)  | Plain HTML and JavaScript |

Each framework package depends on the core, so install only the one for your framework.

## Getting started

### Plain HTML

```html
<scroll-presentation full-screen>
  <scroll-slide name="Intro" effect="fade-out"><h1>Hello</h1></scroll-slide>
  <scroll-slide name="Next" effect="slide-in"><h1>Sliding in</h1></scroll-slide>
</scroll-presentation>
<script type="module">
  import { defineElements } from "@scroll-presentation/core";
  import "@scroll-presentation/core/styles.css";
  defineElements();
</script>
```

### React

```tsx
import { ConfigurableSlide, Presentation } from "react-scroll-presentation";
import "react-scroll-presentation/styles.css";

<Presentation fullScreen>
  <ConfigurableSlide name="Intro" effect="fade-out">
    …
  </ConfigurableSlide>
</Presentation>;
```

Upgrading from react-scroll-presentation 0.x? The old props still work; see
[Upgrading from 0.x](packages/react#upgrading-from-0x).

### Vue

```vue
<scroll-presentation full-screen>
  <scroll-slide name="Intro" effect="fade-out">…</scroll-slide>
</scroll-presentation>
```

with `app.use(ScrollPresentation)` and `isCustomElement` in the Vue plugin options; see the
[Vue setup](packages/vue#setup).

### Angular

```html
<scroll-presentation #deck="scrollPresentation" full-screen>
  <scroll-slide name="Intro" effect="fade-out">…</scroll-slide>
</scroll-presentation>
```

with `provideScrollPresentation()`, `ScrollPresentationDirective` and `CUSTOM_ELEMENTS_SCHEMA`; see the
[Angular setup](packages/angular#setup).

## Effects

`fade-out`, `slide-in`, `slide-out`, `slide-me`, `header`, `transition`, `alternate-slide-in` and
`reveal-slide-in`, selected with `<scroll-slide effect="…">`. The [core reference](packages/core#readme)
describes each effect and option, the elements' properties, methods and `slidechange` event, styling with CSS
custom properties, writing your own effects, and known limitations.

## Browser support

Effects need CSS scroll-driven animations: Chrome and Edge 115+, Safari 26+, Firefox 159+. Older browsers, and
readers who prefer reduced motion, see the slides without effects; the header, navigation and current-slide
tracking still work.

## Repository

```text
packages/core      @scroll-presentation/core  elements and stylesheet, no framework dependencies
packages/react     react-scroll-presentation
packages/vue       vue-scroll-presentation
packages/angular   ng-scroll-presentation
examples/          one playground per framework, plus plain HTML
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers development, testing and releases;
[MODERNIZATION_STEPS.md](MODERNIZATION_STEPS.md) records how the project moved from React components to web
components.

## License

[MIT](LICENSE)
