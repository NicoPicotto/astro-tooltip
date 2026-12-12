import { defineConfig } from "astro/config";
import tooltip from "astro-tooltip";

export default defineConfig({
   integrations: [tooltip()],
});
