import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

const source = (path: string) =>
  fileURLToPath(new URL(`../../${path}`, import.meta.url));

// The core's HTML Storybook is composed into this one: run `npm run storybook:core` alongside in development.
// Built storybooks put the core's under ./core (see the root build-storybook script).
const coreUrl = (configType?: string) =>
  process.env.STORYBOOK_CORE_URL ??
  (configType === "PRODUCTION" ? "./core" : "http://localhost:6007");

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "@storybook/addon-mcp",
  ],
  framework: "@storybook/react-vite",
  refs: (_config, { configType }) => ({
    core: { title: "Core (HTML)", url: coreUrl(configType) },
  }),
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      resolve: {
        alias: [
          {
            find: /^@scroll-presentation\/core\/styles\.css$/,
            replacement: source("core/src/styles.css"),
          },
          {
            find: /^@scroll-presentation\/core$/,
            replacement: source("core/src/index.ts"),
          },
          {
            find: /^react-scroll-presentation$/,
            replacement: source("react/src/index.ts"),
          },
        ],
      },
    });
  },
};

export default config;
