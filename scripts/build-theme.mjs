import { build, context } from "esbuild";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spicetifyOptions } from "./spicetify.mjs";

const watch = process.argv.includes("--watch");
const reactShim = resolve("src/settings/react-shim.ts");

const options = spicetifyOptions({
  entry: "src/theme.ts",
  outfile: "dist/theme.js",
  target: ["chrome98"],
  platform: "browser",
  loader: {
    ".png": "dataurl",
  },
  jsxFactory: "React.createElement",
  jsxFragment: "React.Fragment",
  plugins: [
    {
      name: "react-shim",
      setup(build) {
        build.onResolve({ filter: /^react$/ }, () => ({ path: reactShim }));
      },
    },
  ],
});

mkdirSync("dist", { recursive: true });

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log("Watching src/theme.ts -> dist/theme.js");
} else {
  await build(options);
}
