// Post-build step for ng-scroll-presentation: the package is published from packages/angular, whose
// package.json, README and LICENSE sit next to dist/, so ng-packagr's copies in dist/ aren't needed.
// Also ships the core styles.
import { copyFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

for (const file of ["package.json", "README.md", "LICENSE"]) {
  rmSync(path(`../packages/angular/dist/${file}`), { force: true });
}
copyFileSync(
  path("../packages/core/src/styles.css"),
  path("../packages/angular/dist/styles.css"),
);
