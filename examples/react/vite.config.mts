import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

// Default mode imports the package sources for instant reloads.
// `--mode dist` imports the built packages instead, the way an app installing them would.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: "./",
  resolve: {
    alias:
      mode === "dist"
        ? []
        : [
            {
              find: /^react-scroll-presentation\/styles\.css$/,
              replacement: path("../../packages/core/src/styles.css"),
            },
            {
              find: /^react-scroll-presentation$/,
              replacement: path("../../packages/react/src/index.ts"),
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
