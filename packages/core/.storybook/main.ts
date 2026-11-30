import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/html-vite";

const source = (file: string) =>
  fileURLToPath(new URL(`../src/${file}`, import.meta.url));

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(js|ts)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  framework: "@storybook/html-vite",
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      resolve: {
        alias: [
          {
            find: /^@scroll-presentation\/core\/styles\.css$/,
            replacement: source("styles.css"),
          },
          {
            find: /^@scroll-presentation\/core$/,
            replacement: source("index.ts"),
          },
        ],
      },
    });
  },
};

export default config;
