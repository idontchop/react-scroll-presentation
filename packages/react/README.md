# react-scroll-presentation

Presentations advanced by scrolling, for React 19. Built on the
[`@scroll-presentation/core`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#readme)
web components: effects are CSS scroll-driven animations, and React only renders the tags.

```sh
npm install react-scroll-presentation
```

`@scroll-presentation/core` comes with it as a dependency; `react` (19 or later) is a peer dependency.

## Getting started

```tsx
import {
  ConfigurableSlide,
  Presentation,
  usePresentation,
} from "react-scroll-presentation";
import "react-scroll-presentation/styles.css";

function Nav() {
  const { currentSlide, scrollToSlide } = usePresentation();
  return (
    <nav>
      {["Intro", "Stages"].map((name) => (
        <button
          key={name}
          aria-current={name === currentSlide}
          onClick={() => scrollToSlide(name)}
        >
          {name}
        </button>
      ))}
    </nav>
  );
}

export function App() {
  return (
    <Presentation fullScreen onSlideChange={({ name }) => console.log(name)}>
      <ConfigurableSlide name="Intro" effect="fade-out">
        <section className="panel">Hello</section>
      </ConfigurableSlide>
      <ConfigurableSlide name="Header" effect="header">
        <Nav />
      </ConfigurableSlide>
      <ConfigurableSlide
        name="Stages"
        effect="transition"
        scrollViewport
        scrollSpeed={4}
        fullScreen
      >
        <section className="panel">One</section>
        <section className="panel">Two</section>
      </ConfigurableSlide>
    </Presentation>
  );
}
```

The effects, their options and browser support are documented in the
[core reference](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#effects).
[`examples/react`](https://github.com/idontchop/react-scroll-presentation/tree/main/examples/react) is a
complete app.

## API

### `<Presentation>`

Renders `<scroll-presentation>` and provides the presentation to `usePresentation()`. It registers the custom
elements on first render.

| Prop            | Type                                  | Description                                                                                 |
| --------------- | ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `fullScreen`    | `boolean`                             | Use the page's scroll. Without it, the presentation scrolls itself (100vh tall by default). |
| `onSlideChange` | `(detail: SlideChangeDetail) => void` | Called with `{ name, index, slide }` when the slide in view changes.                        |
| `ref`           | `Ref<ScrollPresentationElement>`      | The element, with `currentSlide` and `scrollToSlide`.                                       |

Other props (`className`, `style`, `id`, …) go to the element.

### `<ConfigurableSlide>`

Renders `<scroll-slide>`. Props: `name`, `effect`, `hold`, `right`, `scrollSpeed`, `scrollViewport`, `fullScreen`,
`staticFirstChild`, `transitionSpeed`, plus any HTML attribute. Children render as they are.

### `usePresentation()`

Inside `<Presentation>`, returns `{ currentSlide, currentIndex, scrollToSlide }`.

`usePresentation(ref, { onSlideChange })` does the same for a `<scroll-presentation>` you render yourself:

```tsx
function Deck() {
  const ref = useRef<ScrollPresentationElement>(null);
  const { currentSlide } = usePresentation(ref);
  return (
    <scroll-presentation ref={ref} full-screen>
      <scroll-slide name="One" effect="fade-out" hold={2} />
    </scroll-presentation>
  );
}
```

The package adds JSX typings for both tags, so attributes and effect names are type-checked. Call
`defineElements()` yourself if you only use the tags.

## Upgrading from 0.x

The 0.x API still works on top of the web components:

| 0.x                                                         | Now                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `title="Intro"`                                             | Still works; prefer `name` (`title` also shows a tooltip).                    |
| `fadeOut={{ hold: 2 }}`, `slideIn`, `slideMe`, `slideOut`   | Same props, or `effect="fade-out" hold={2}`.                                  |
| `transition={{ scrollViewPort: true, scrollSpeed: 6 }}`     | Same props, or `effect="transition" scrollViewport scrollSpeed={6}`.          |
| `alternateSlideIn`, `revealSlideIn`, `header`               | Same props. `revealSlideIn` and `slideOut` work now.                          |
| `background` param                                          | Still applied as a contained background image; prefer your own CSS.           |
| `PresentationContext` with `current` and `setScrollToSlide` | Still provided; prefer `usePresentation()` (`currentSlide`, `scrollToSlide`). |
| `HelloWorld` export                                         | Removed (it was a demo).                                                      |
| `styled-components` peer                                    | Removed. Import `react-scroll-presentation/styles.css` once instead.          |

Behaviour changes:

- **One effect per slide.** 0.x combined several effect props depending on their order. Now the first of
  `transition`, `alternateSlideIn`, `revealSlideIn`, `slideIn`, `slideOut`, `slideMe`, `fadeOut` applies and the
  console warns about the rest. `effect` overrides them all.
- **Children render as written.** Slides no longer wrap each child in a `<div>`.
- **`scrollSpeed`** is the distance to step through all of a stage's children, in content heights (or viewports
  with `scrollViewport`).
- **Effects are CSS.** They need a browser with scroll-driven animations; older browsers show the slides without
  effects.

## License

[MIT](./LICENSE)
