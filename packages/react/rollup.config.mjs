import { libraryConfig } from "../../scripts/rollup-library.mjs";

export default libraryConfig({
  external: ["react", "@scroll-presentation/core"],
  copy: [["../core/src/styles.css", "dist/styles.css"]],
});
