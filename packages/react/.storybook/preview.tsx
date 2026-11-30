import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    a11y: {
      // 'todo' shows violations in the test UI only; 'error' would fail CI.
      test: "todo",
    },
  },
};

export default preview;
