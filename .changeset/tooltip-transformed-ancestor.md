---
"astro-tooltip": patch
---

Fix tooltips rendering on top of their trigger inside a transformed ancestor (e.g. an astro-reveal animation, or any parent with `transform`, `filter` or `will-change`). The anchored layer now places tooltips with `anchor()` insets instead of `position-area`, and adds edge-aligned fallbacks so they stay on screen near the viewport edges.
