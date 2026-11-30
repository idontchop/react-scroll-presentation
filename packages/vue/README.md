# vue-scroll-presentation

Presentations advanced by scrolling, for Vue 3.5+. Built on the
[`@scroll-presentation/core`](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#readme)
web components: effects are CSS scroll-driven animations, and your templates use the tags directly.

```sh
npm install vue-scroll-presentation
```

`@scroll-presentation/core` comes with it as a dependency; `vue` is a peer dependency.

## Setup

Tell Vue's template compiler that the tags are custom elements, and register them with the plugin:

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import { isCustomElement } from "vue-scroll-presentation";

export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement } } })],
};
```

```ts
// main.ts
import { createApp } from "vue";
import { ScrollPresentation } from "vue-scroll-presentation";
import "vue-scroll-presentation/styles.css";
import App from "./App.vue";

createApp(App).use(ScrollPresentation).mount("#app");
```

`isCustomElement` only matches `scroll-presentation` and `scroll-slide`. If you already have an
`isCustomElement`, combine them: `(tag) => isCustomElement(tag) || mine(tag)`.

## Usage

```vue
<script setup lang="ts">
import { useTemplateRef } from "vue";
import {
  usePresentation,
  type ScrollPresentationElement,
} from "vue-scroll-presentation";

const { currentSlide, scrollToSlide } = usePresentation(
  useTemplateRef<ScrollPresentationElement>("deck"),
);
</script>

<template>
  <scroll-presentation
    ref="deck"
    full-screen
    @slidechange="(e) => console.log(e.detail.name)"
  >
    <scroll-slide name="Intro" effect="fade-out">…</scroll-slide>
    <scroll-slide name="Header" effect="header">
      <button @click="scrollToSlide('Stages')">{{ currentSlide }}</button>
    </scroll-slide>
    <scroll-slide
      name="Stages"
      effect="transition"
      scroll-viewport
      :scroll-speed="4"
      full-screen
      >…</scroll-slide
    >
  </scroll-presentation>
</template>
```

The effects, their attributes and browser support are documented in the
[core reference](https://github.com/idontchop/react-scroll-presentation/tree/main/packages/core#effects).
[`examples/vue`](https://github.com/idontchop/react-scroll-presentation/tree/main/examples/vue) is a complete app.

## API

| Export                           | Description                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScrollPresentation`             | Plugin that registers the custom elements (`app.use(ScrollPresentation)`).                                                                   |
| `isCustomElement(tag)`           | For `compilerOptions.isCustomElement`.                                                                                                       |
| `usePresentation(ref, options?)` | Returns `{ currentSlide, currentIndex, scrollToSlide }`; the first two are readonly refs. `options.onSlideChange` is called on every change. |
| `TAGS`                           | `["scroll-presentation", "scroll-slide"]`.                                                                                                   |

The package declares both tags as global components for type-checking, so `vue-tsc` and Volar check attribute
values (such as `effect`) and the `slidechange` event payload. Everything from the core is re-exported.

## License

[MIT](./LICENSE)
