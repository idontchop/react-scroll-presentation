import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const core = (file: string) =>
  fileURLToPath(new URL(`../../packages/core/src/${file}`, import.meta.url));

// Points the package name at the core source, so the page always runs the current core.
// The core's acceptance tests (packages/core/test/vanilla.test.ts) load this page.
export default defineConfig({
  base: "./",
  resolve: {
    alias: [
      {
        find: /^@scroll-presentation\/core\/styles\.css$/,
        replacement: core("styles.css"),
      },
      { find: /^@scroll-presentation\/core$/, replacement: core("index.ts") },
    ],
  },
  server: {
    fs: { allow: [repoRoot] },
  },
});
