import { libraryConfig } from "../../scripts/rollup-library.mjs";

export default libraryConfig({
  external: [],
  copy: [["src/styles.css", "dist/styles.css"]],
});
