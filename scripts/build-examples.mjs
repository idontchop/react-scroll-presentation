// Builds the playgrounds against the built packages and assembles the GitHub Pages site in site/:
//   site/index.html, site/examples/<name>/, site/storybook/ (copied from storybook-static/ when present).
// Run `npm run build` (and `npm run build-storybook`) first.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const path = (relative) =>
  fileURLToPath(new URL(`../${relative}`, import.meta.url));
const examples = [
  ["vanilla", "Plain HTML and JavaScript with @scroll-presentation/core"],
  [
    "react",
    "React, using the 0.x-compatible <Presentation> and <ConfigurableSlide>",
  ],
  ["vue", "Vue, using usePresentation and the custom elements in templates"],
  ["angular", "Angular, using ScrollPresentationDirective"],
];

rmSync(path("site"), { recursive: true, force: true });
mkdirSync(path("site"), { recursive: true });

for (const [name] of examples) {
  await build({
    root: path(`examples/${name}`),
    configFile: path(`examples/${name}/vite.config.mts`),
    // The vanilla example always uses the core source; the others switch to the built packages in dist mode.
    mode: name === "vanilla" ? "production" : "dist",
    logLevel: "warn",
    build: { outDir: path(`site/examples/${name}`), emptyOutDir: true },
  });
}

const hasStorybook = existsSync(path("storybook-static/index.html"));
if (hasStorybook)
  cpSync(path("storybook-static"), path("site/storybook"), { recursive: true });

const links = examples
  .map(
    ([name, text]) =>
      `<li><a href="examples/${name}/">${name}</a>: ${text}</li>`,
  )
  .join("\n      ");
writeFileSync(
  path("site/index.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>scroll-presentation</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 44rem; margin: 3rem auto; padding: 0 1rem; line-height: 1.6; }
      code { background: #f2f2f2; padding: 0.1em 0.3em; border-radius: 4px; }
    </style>
  </head>
  <body>
    <h1>scroll-presentation</h1>
    <p>Presentations advanced by scrolling, built on <code>&lt;scroll-presentation&gt;</code> and
      <code>&lt;scroll-slide&gt;</code> web components with CSS scroll-driven effects.</p>
    <h2>Examples</h2>
    <ul>
      ${links}
    </ul>
    ${hasStorybook ? '<h2>Storybook</h2>\n    <p><a href="storybook/">Every effect, for HTML and React</a></p>' : ""}
    <p><a href="https://github.com/idontchop/react-scroll-presentation">Source on GitHub</a></p>
  </body>
</html>
`,
);
console.log(
  `Site written to site/ (${examples.length} examples${hasStorybook ? ", storybook" : ""}).`,
);
