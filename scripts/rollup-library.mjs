import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import resolve from "@rollup/plugin-node-resolve";
import esbuild from "rollup-plugin-esbuild";
import { dts } from "rollup-plugin-dts";

/**
 * Rollup config shared by the core and React packages: ESM + CJS bundles,
 * plus bundled declarations for both module formats.
 *
 * @param {object} options
 * @param {string[]} options.external Bare imports that stay external (dependencies and peers).
 * @param {[string, string][]} [options.copy] Extra files to copy, as [from, to] pairs.
 */
export function libraryConfig({ external, copy = [] }) {
  const isExternal = (id) =>
    external.some((name) => id === name || id.startsWith(`${name}/`));
  const copyFiles = {
    name: "copy-files",
    writeBundle() {
      for (const [from, to] of copy) {
        mkdirSync(dirname(to), { recursive: true });
        copyFileSync(from, to);
      }
    },
  };

  return [
    {
      input: "src/index.ts",
      output: [
        { file: "dist/index.js", format: "esm", sourcemap: true },
        { file: "dist/index.cjs", format: "cjs", sourcemap: true },
      ],
      external: isExternal,
      plugins: [
        resolve({ extensions: [".mjs", ".js", ".ts", ".tsx"] }),
        esbuild({ target: "es2022", jsx: "automatic" }),
        copyFiles,
      ],
    },
    {
      // TypeScript 7 has no compiler API; rollup-plugin-dts uses the `typescript` (TS 6) alias.
      input: "src/index.ts",
      output: [
        { file: "dist/index.d.ts", format: "esm" },
        { file: "dist/index.d.cts", format: "esm" },
      ],
      external: isExternal,
      plugins: [dts({ tsconfig: "tsconfig.json" })],
    },
  ];
}
