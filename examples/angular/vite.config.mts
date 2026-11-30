import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

// A JIT-compiled Angular app keeps this playground on plain Vite (no Angular CLI). Real apps use the CLI's
// AOT build, which links the package's partially compiled code.
// Default mode imports the package sources for instant reloads; `--mode dist` uses the built packages.
export default defineConfig(({ mode }) => ({
  base: "./",
  resolve: {
    alias:
      mode === "dist"
        ? []
        : [
            {
              find: /^ng-scroll-presentation\/styles\.css$/,
              replacement: path("../../packages/core/src/styles.css"),
            },
            {
              find: /^ng-scroll-presentation$/,
              replacement: path("../../packages/angular/src/index.ts"),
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
