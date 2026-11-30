// Post-build step for ng-scroll-presentation: the package is published from packages/angular, whose
// package.json points into dist/, so ng-packagr's own dist/package.json isn't needed. Also ships the core styles.
import { copyFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

rmSync(path("../packages/angular/dist/package.json"), { force: true });
copyFileSync(
  path("../packages/core/src/styles.css"),
  path("../packages/angular/dist/styles.css"),
);
