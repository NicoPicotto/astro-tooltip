---
"astro-tooltip": minor
---

`<Popover>` API and typing improvements:

- New `triggerText` prop for the trigger's text. `label` still works as a deprecated alias until 1.0.
- `<Popover>` marks its panel with `data-popover-anchored`. Raw markup can use the same attribute to opt into anchored placement, and an inline `position-anchor` alone keeps working.
- Real prop types: `<Tooltip>` is polymorphic (`Polymorphic<{ as }>`, so attributes are checked against the rendered tag), `<Popover>` accepts `HTMLAttributes<"div">`, and `triggerProps` is typed as button attributes.
- `package.json` declares `"sideEffects": ["*.css"]`.
