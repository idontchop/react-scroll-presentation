import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

// Library mode: one ESM bundle; vue-tsc writes the declarations afterwards (see the build script).
export default defineConfig({
  build: {
    lib: { entry: path("src/index.ts"), formats: ["es"], fileName: "index" },
    sourcemap: true,
    rollupOptions: { external: ["vue", "@scroll-presentation/core"] },
  },
  plugins: [
    {
      name: "copy-core-styles",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "styles.css",
          source: readFileSync(path("../core/src/styles.css"), "utf8"),
        });
      },
    },
  ],
});
