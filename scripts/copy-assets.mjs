// Copies non-TS assets into dist so resolved paths (./styles/tooltip.css) work.
import { cp, mkdir } from "node:fs/promises";
await mkdir("dist/styles", { recursive: true });
await cp("src/styles/tooltip.css", "dist/styles/tooltip.css");
console.log("[astro-tooltip] copied styles to dist/styles/tooltip.css");
