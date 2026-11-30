import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

// Tests import package sources, not builds, so they run without `npm run build`.
const alias = [
  {
    find: /^@scroll-presentation\/core\/styles\.css$/,
    replacement: path("packages/core/src/styles.css"),
  },
  {
    find: /^@scroll-presentation\/core$/,
    replacement: path("packages/core/src/index.ts"),
  },
  {
    find: /^react-scroll-presentation$/,
    replacement: path("packages/react/src/index.ts"),
  },
  {
    find: /^vue-scroll-presentation$/,
    replacement: path("packages/vue/src/index.ts"),
  },
  {
    find: /^ng-scroll-presentation$/,
    replacement: path("packages/angular/src/index.ts"),
  },
];

// Scroll-driven animations and layout need a real browser; jsdom can't run them.
// The core runs in all three engines; connectors only add framework glue, so Chromium covers them.
type Engine = "chromium" | "firefox" | "webkit";
const browser = (engines: Engine[] = ["chromium"]) => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: engines.map((engine) => ({ browser: engine })),
  viewport: { width: 1280, height: 720 },
});

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "core",
          include: ["packages/core/test/**/*.test.ts"],
          browser: browser(["chromium", "firefox", "webkit"]),
        },
      },
      {
        extends: true,
        plugins: [react()],
        test: {
          name: "react",
          include: ["packages/react/test/**/*.test.tsx"],
          browser: browser(),
        },
      },
      {
        extends: true,
        plugins: [vue()],
        test: {
          name: "vue",
          include: ["packages/vue/test/**/*.test.ts"],
          browser: browser(),
        },
      },
      {
        extends: true,
        test: {
          name: "angular",
          include: ["packages/angular/test/**/*.test.ts"],
          browser: browser(),
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path("packages/core/.storybook") }),
        ],
        test: { name: "storybook-core", browser: browser() },
      },
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path("packages/react/.storybook") }),
        ],
        test: { name: "storybook-react", browser: browser() },
      },
    ],
  },
});
