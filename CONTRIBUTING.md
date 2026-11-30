# Contributing

Thanks for helping! This is an npm workspace: one package per directory under `packages/`, with shared tooling at
the root. Node 24 or later is required.

```sh
npm install
npx playwright install chromium firefox webkit   # browsers for the tests
```

## Playgrounds and Storybook

| Command                      | Opens                                                              |
| ---------------------------- | ------------------------------------------------------------------ |
| `npm run playground:vanilla` | `examples/vanilla`: plain HTML using the core source               |
| `npm run playground`         | `examples/react`, using the package sources (instant reloads)      |
| `npm run playground:dist`    | `examples/react` against the built packages, like an installed app |
| `npm run playground:vue`     | `examples/vue`                                                     |
| `npm run playground:angular` | `examples/angular` (a JIT Angular app on plain Vite)               |
| `npm run storybook`          | React Storybook on port 6006, composing the core's                 |
| `npm run storybook:core`     | Core (HTML) Storybook on port 6007; run it too to see it composed  |

Each playground accepts `--mode dist` to use the built packages (`npm run build` first).

## Checks

| Command                   | What it does                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| `npm test`                | Vitest in browser mode: core tests in Chromium, Firefox and WebKit; connector and story tests in Chromium |
| `npm run typecheck`       | TypeScript 7 over every package, test, story and example, plus `vue-tsc` for the Vue example              |
| `npm run lint`            | ESLint (with `react-hooks` rules for React code)                                                          |
| `npm run format`          | Prettier (`format:check` in CI)                                                                           |
| `npm run build`           | Builds every package into its `dist/`                                                                     |
| `npm run check:packages`  | `publint` and `@arethetypeswrong/cli` against each packed package                                         |
| `npm run build-storybook` | Builds both Storybooks into `storybook-static/`                                                           |
| `npm run build-examples`  | Builds the playgrounds and assembles the Pages site in `site/`                                            |

CI runs all of these on every pull request.

Tests use real browsers because jsdom can't run layout or scroll-driven animations. Core acceptance tests load
`examples/vanilla`, so that page is also the core's contract: keep it working.

## TypeScript versions

`typescript` resolves to TypeScript 6 (the `@typescript/typescript6` package), because Angular's compiler,
ng-packagr, vue-tsc, typescript-eslint and rollup-plugin-dts need its compiler API. The `tsc` command is
TypeScript 7 (installed as `@typescript/native`) and does the type-checking.

## Package rules

- `core` never imports a framework or a connector; connectors depend on `core` and never on each other.
- Connectors list `@scroll-presentation/core` as a dependency and their framework as a peer dependency.
- Each connector re-exports `styles.css`, so users import it from the package they installed.
- Builds: Rollup for `core` and `react` (ESM, CJS, bundled `.d.ts`), Vite library mode plus `vue-tsc` for `vue`,
  ng-packagr (partial compilation) for `angular`.

## Changesets and releases

Every pull request that changes a published package needs a changeset:

```sh
npm run changeset
```

Pick the packages, the bump type and write a line for the changelog. Changes that don't affect a package (tests,
docs, tooling) can skip it, or add one with `npx changeset --empty`.

Releases are automated by `.github/workflows/release.yml`:

1. On `main`, pending changesets keep a **Version packages** pull request up to date. It bumps versions and
   writes each package's `CHANGELOG.md`.
2. Merging it builds, validates and packs the packages, then publishes them to npm with **trusted publishing**
   (OIDC): no npm token is stored, and npm adds provenance attestations. Each package's trusted publisher on
   npmjs.com must name `release.yml` and the `npm` environment, and allow `npm publish`.
3. Every push to `main` also deploys the Storybook and examples to GitHub Pages.

The repository is in Changesets **pre mode** (`.changeset/pre.json`), so releases are `0.1.0-next.N` on the
`next` dist-tag. Run `npx changeset pre exit` in a pull request when the API is ready for a stable release.

Nothing is published from a developer machine, and `dist/` is never committed.
