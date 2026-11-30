# ng-scroll-presentation

Presentations advanced by scrolling, for Angular 21+. Built on the
[`@scroll-presentation/core`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#readme)
web components: effects are CSS scroll-driven animations, and your templates use the tags directly.

```sh
npm install ng-scroll-presentation
```

`@scroll-presentation/core` comes with it as a dependency; `@angular/core` is a peer dependency.

## Setup

Register the elements when the app starts, and add the stylesheet (for example in `angular.json` `styles`, or
`@import "ng-scroll-presentation/styles.css";` in your global stylesheet):

```ts
// main.ts
import { bootstrapApplication } from "@angular/platform-browser";
import { provideScrollPresentation } from "ng-scroll-presentation";
import { App } from "./app";

bootstrapApplication(App, { providers: [provideScrollPresentation()] });
```

## Usage

Components that use the tags import `ScrollPresentationDirective` and allow custom elements:

```ts
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";
import {
  ScrollPresentationDirective,
  type SlideChangeDetail,
} from "ng-scroll-presentation";

@Component({
  selector: "app-deck",
  imports: [ScrollPresentationDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <scroll-presentation
      #deck="scrollPresentation"
      full-screen
      (slideChange)="log($event)"
    >
      <scroll-slide name="Intro" effect="fade-out">…</scroll-slide>
      <scroll-slide name="Header" effect="header">
        <button (click)="deck.scrollToSlide('Stages')">
          {{ deck.currentSlide() }}
        </button>
      </scroll-slide>
      <scroll-slide
        name="Stages"
        effect="transition"
        scroll-viewport
        [scrollSpeed]="4"
        full-screen
        >…</scroll-slide
      >
    </scroll-presentation>
  `,
})
export class Deck {
  log(detail: SlideChangeDetail) {
    console.log(detail.name);
  }
}
```

Property bindings such as `[hold]="2"` and `[effect]="effect()"` set the slide's properties directly.

The effects, their attributes and browser support are documented in the
[core reference](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#effects).
[`examples/angular`](https://github.com/idontchop/react-scroll-presentation/tree/main/examples/angular) is a
complete app.

## API

| Export                        | Description                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `provideScrollPresentation()` | Environment providers that register the custom elements at startup.                |
| `ScrollPresentationDirective` | Standalone directive on `<scroll-presentation>`, exported as `scrollPresentation`. |

`ScrollPresentationDirective` members:

| Member                                 | Description                                                              |
| -------------------------------------- | ------------------------------------------------------------------------ |
| `currentSlide()` / `currentIndex()`    | Signals with the slide in view (name, or index when unnamed).            |
| `scrollToSlide(nameOrIndex, options?)` | Scrolls to a slide. Returns `false` when no slide matches.               |
| `(slideChange)`                        | Output emitting `{ name, index, slide }` when the slide in view changes. |

The package is built with ng-packagr in partial compilation mode (Angular Package Format), and works with server
rendering: registration only happens in the browser. Everything from the core is re-exported.

## License

[MIT](./LICENSE)
