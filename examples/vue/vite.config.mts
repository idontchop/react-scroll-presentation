import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { isCustomElement } from "../../packages/vue/src/index";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

// Default mode imports the package sources for instant reloads; `--mode dist` uses the built packages.
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [vue({ template: { compilerOptions: { isCustomElement } } })],
  resolve: {
    alias:
      mode === "dist"
        ? []
        : [
            {
              find: /^vue-scroll-presentation\/styles\.css$/,
              replacement: path("../../packages/core/src/styles.css"),
            },
            {
              find: /^vue-scroll-presentation$/,
              replacement: path("../../packages/vue/src/index.ts"),
            },
            {
              find: /^@scroll-presentation\/core$/,
              replacement: path("../../packages/core/src/index.ts"),
            },
          ],
  },
  server: {
    fs: { allow: [path("../..")] },
  },
}));
