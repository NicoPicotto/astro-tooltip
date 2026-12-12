# astro-tooltip

## 0.2.0

### Minor Changes

- a3f845a: `<Popover>` API and typing improvements:

  - New `triggerText` prop for the trigger's text. `label` still works as a deprecated alias until 1.0.
  - `<Popover>` marks its panel with `data-popover-anchored`. Raw markup can use the same attribute to opt into anchored placement, and an inline `position-anchor` alone keeps working.
  - Real prop types: `<Tooltip>` is polymorphic (`Polymorphic<{ as }>`, so attributes are checked against the rendered tag), `<Popover>` accepts `HTMLAttributes<"div">`, and `triggerProps` is typed as button attributes.
  - `package.json` declares `"sideEffects": ["*.css"]`.

### Patch Changes

- a3f845a: Tooltip fixes:

  - **Hover bridge works.** The pointer can now move from the trigger onto the tooltip without it closing: the hidden state no longer sets `pointer-events: none`, which flipped instantly. (Known WebKit bug: Safari runs no transitions on an anchor-positioned `::after`, so there the anchored tooltip hides immediately.)
  - **Your `position` wins.** `position: relative` on triggers now applies only in the classic fallback, so it no longer overrides e.g. Tailwind v4's `absolute` when layer order puts `astro-tooltip` above `utilities`.
  - **Nested triggers** show only the innermost tooltip.
  - **No phantom horizontal scroll** in the classic fallback: hidden tooltips no longer add scrollable overflow near the viewport edges.
  - `style` passed as an object (`style={{ … }}`) works on `<Tooltip>`, `<Popover>` and `triggerProps`. Before, it rendered `[object Object]`.
  - Generated ids are deterministic per page (reproducible builds), and custom popover ids with `.`, `:` or spaces produce a valid CSS anchor name.
  - `<Tooltip label>` without `as` no longer puts an invalid `aria-label` on a generic `<span>`.
  - The integration logs at debug level instead of info.
  - README: new Limitations section, a cascade-layer order tip, manual `styles.css` import.

## 0.1.1

### Patch Changes

- efc39ab: Fix tooltips rendering on top of their trigger inside a transformed ancestor (e.g. an astro-reveal animation, or any parent with `transform`, `filter` or `will-change`). The anchored layer now places tooltips with `anchor()` insets instead of `position-area`, and adds edge-aligned fallbacks so they stay on screen near the viewport edges.
