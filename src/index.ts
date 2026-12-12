import type { AstroIntegration } from "astro";
import { readFileSync } from "node:fs";

// Read our own package name so injected imports keep resolving even if the
// package is renamed/forked. (dist/index.js -> ../package.json = package root.)
const PKG = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf-8")
) as { name: string };

/**
 * astro-tooltip — tooltips & popovers for Astro. Zero runtime JS, always.
 *
 * The integration only injects one stylesheet. Tooltips run on CSS
 * (`data-tooltip` + anchor positioning), popovers on the native Popover API.
 */
export default function astroTooltip(): AstroIntegration {
  return {
    name: PKG.name,
    hooks: {
      "astro:config:setup": ({ injectScript, logger }) => {
        // Injecting at the `page-ssr` stage associates the stylesheet with
        // each page's server render, so Astro emits the <link>/inline <style>
        // reliably — and ships ZERO client JS.
        injectScript("page-ssr", `import ${JSON.stringify(`${PKG.name}/styles.css`)};`);
        logger.debug("enabled (zero runtime JS)");
      },
    },
  };
}
