import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    helpers: "src/helpers.ts",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
});
