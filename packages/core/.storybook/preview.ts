import type { Preview } from "@storybook/html-vite";
import "@scroll-presentation/core/styles.css";
import { defineElements } from "@scroll-presentation/core";

defineElements();

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    a11y: { test: "todo" },
  },
};

export default preview;
