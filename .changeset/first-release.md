---
"@scroll-presentation/core": minor
"react-scroll-presentation": minor
"vue-scroll-presentation": minor
"ng-scroll-presentation": minor
---

First release of the framework-free core and its connectors.

- `@scroll-presentation/core`: `<scroll-presentation>` and `<scroll-slide>` web components with CSS scroll-driven
  effects (fade-out, slide-in, slide-out, slide-me, header, transition, alternate-slide-in, reveal-slide-in),
  current-slide tracking, `scrollToSlide` and a `slidechange` event.
- `react-scroll-presentation`: rewritten on the core. `<Presentation>` and `<ConfigurableSlide>` keep the 0.x props,
  and `usePresentation` reads the current slide.
- `vue-scroll-presentation` and `ng-scroll-presentation`: tag typings plus a composable or directive.
