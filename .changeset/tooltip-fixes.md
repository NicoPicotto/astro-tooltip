---
"astro-tooltip": patch
---

Tooltip fixes:

- **Hover bridge works.** The pointer can now move from the trigger onto the tooltip without it closing: the hidden state no longer sets `pointer-events: none`, which flipped instantly. (Known WebKit bug: Safari runs no transitions on an anchor-positioned `::after`, so there the anchored tooltip hides immediately.)
- **Your `position` wins.** `position: relative` on triggers now applies only in the classic fallback, so it no longer overrides e.g. Tailwind v4's `absolute` when layer order puts `astro-tooltip` above `utilities`.
- **Nested triggers** show only the innermost tooltip.
- **No phantom horizontal scroll** in the classic fallback: hidden tooltips no longer add scrollable overflow near the viewport edges.
- `style` passed as an object (`style={{ … }}`) works on `<Tooltip>`, `<Popover>` and `triggerProps`. Before, it rendered `[object Object]`.
- Generated ids are deterministic per page (reproducible builds), and custom popover ids with `.`, `:` or spaces produce a valid CSS anchor name.
- `<Tooltip label>` without `as` no longer puts an invalid `aria-label` on a generic `<span>`.
- The integration logs at debug level instead of info.
- README: new Limitations section, a cascade-layer order tip, manual `styles.css` import.
