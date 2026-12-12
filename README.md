# astro-tooltip

**[Documentación & Demo](https://astro-tooltip.nicopicotto.dev/) · [Playground](https://astro-tooltip.nicopicotto.dev/playground/)**

Tooltips and popovers for [Astro](https://astro.build) — hover hints, icon labels, click menus — that work with **any** UI framework or no framework at all.

- **Zero runtime JS. Always.** Not "by default": there is no JS mode. Tooltips use native CSS [anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning), popovers use the native [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). Your page ships a single stylesheet and nothing else.
- **Smart where it can be, solid everywhere.** Modern browsers get tooltips that flip when they don't fit and escape `overflow: hidden` parents. Everyone else gets the classic CSS tooltip. Same markup, no mode to pick.
- **UI-agnostic.** Astro outputs HTML in the end, so the same `data-tooltip` attribute works whether the markup came from a React, Vue, Svelte island, or plain HTML.
- **Accessible by design.** The tooltip text never pollutes the trigger's accessible name, `aria-describedby` is wired at build time, keyboard focus shows tooltips, and `prefers-reduced-motion` is respected out of the box.
- **Plays nice with View Transitions** and late-hydrating islands — there's no script to re-initialise.

It's the [Tippy](https://github.com/atomiks/tippyjs) idea, rebuilt for the anchor-positioning era.

## Install

```sh
npx astro add astro-tooltip
```

Or manually:

```sh
npm install astro-tooltip
```

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import tooltip from "astro-tooltip";

export default defineConfig({
  integrations: [tooltip()],
});
```

That's it. The integration injects the stylesheet for you — no manual CSS import needed.

## Usage

Use the component:

```astro
---
import Tooltip from "astro-tooltip/Tooltip.astro";
---
<Tooltip as="button" text="Save your changes">Save</Tooltip>

<Tooltip as="button" text="Delete" label>🗑</Tooltip>

<Tooltip text="Opens in a new tab" placement="bottom">
  <a href="https://astro.build" target="_blank">Wrap anything.</a>
</Tooltip>
```

Or the raw attribute (works on anything, including markup from other frameworks):

```html
<button data-tooltip="Save your changes">Save</button>
<button aria-label="Copy to clipboard" data-tooltip>⎘</button>
```

An empty `data-tooltip` shows the element's `aria-label`: one string is both the accessible name and the visible tooltip. Perfect for icon-only buttons.

### Placements

| Value    | Effect                                          |
| -------- | ----------------------------------------------- |
| `top`    | above the trigger — **default**; flips below    |
| `bottom` | below the trigger; flips above                  |
| `left`   | to the left; flips right                        |
| `right`  | to the right; flips left                        |

```html
<button data-tooltip="Your account" data-tooltip-placement="bottom">Profile</button>
```

Flipping happens where CSS anchor positioning is supported (see [the two layers](#the-two-layers)).

### Popovers

Click to open, click outside or press Escape to close — all handled by the browser:

```astro
---
import Popover from "astro-tooltip/Popover.astro";
---
<Popover label="Options" placement="bottom-start">
  <a href="/settings">Settings</a>
  <a href="/logout">Log out</a>
</Popover>

<Popover placement="top">
  <span slot="trigger">⋯</span>
  <p>Custom trigger content via the "trigger" slot.</p>
</Popover>
```

The component renders the trigger `<button>` and the panel, and wires them together with `popovertarget` and a unique CSS anchor at build time. Placements: `bottom` (default), `top`, `left`, `right`, `bottom-start`, `bottom-end`, `top-start`, `top-end`.

Or the raw markup. Give it an anchor and it's placed next to its trigger; without one it opens centred (the browser default):

```html
<button popovertarget="menu" style="anchor-name: --menu">Options</button>
<div id="menu" popover data-popover="bottom" style="position-anchor: --menu">…</div>
```

> Popover panels render a `<div>`, so don't put them inside a `<p>`. And if you set your own `anchor-name` on an element that also has `data-tooltip`, include the tooltip's anchor in the list: `anchor-name: --menu, --astro-tooltip` (the `<Popover>` component does this for you).

### Props

`<Tooltip>`:

| Prop        | Type                                     | Default   |
| ----------- | ---------------------------------------- | --------- |
| `text`      | `string` (required)                      | —         |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"top"`   |
| `as`        | any tag — renders the trigger itself and wires `aria-describedby` | `"span"` (wrapper) |
| `label`     | `boolean` — use `text` as the `aria-label` | `false` |
| `theme`     | `"dark" \| "light"`                      | `"dark"`  |
| `delay`     | `"instant" \| "short" \| "long"`         | `"short"` |
| `size`      | `"small" \| "large"`                     | —         |
| `offset`    | CSS length, e.g. `"12px"`                | `8px`     |
| `maxWidth`  | CSS length, e.g. `"20rem"`               | `16rem`   |
| `open`      | `boolean` — force it visible             | `false`   |

`<Popover>`:

| Prop           | Type                                                  | Default    |
| -------------- | ----------------------------------------------------- | ---------- |
| `label`        | trigger text (or use the `trigger` slot)              | —          |
| `placement`    | see above                                             | `"bottom"` |
| `mode`         | `"auto"` (light-dismiss) \| `"manual"`                | `"auto"`   |
| `theme`        | `"dark" \| "light"`                                   | `"dark"`   |
| `id`           | panel id                                              | generated  |
| `triggerClass` | class for the trigger button                          | —          |
| `triggerProps` | extra attributes for the trigger, e.g. `{ "aria-label": "Menu" }` | — |

## The two layers

There's no engine to choose: one stylesheet upgrades itself with `@supports`.

| Layer                | Runtime JS | Behaviour                                                        | Browser support                               |
| -------------------- | ---------- | ---------------------------------------------------------------- | --------------------------------------------- |
| **Anchored**         | **none**   | flips when it doesn't fit, escapes `overflow: hidden`, stays on screen | browsers with CSS anchor positioning + `anchor-scope` |
| **Classic** (fallback) | **none** | positioned above/below/beside the trigger, no flipping           | everywhere                                    |

Why this matters: everything that depends on anchor positioning lives inside an `@supports` block. A browser that doesn't understand it simply keeps the classic rules — so a tooltip can never end up broken or stuck invisible. Popovers follow the same idea: the hidden/animated state only exists inside `@supports selector(:popover-open)`, and a popover without a `position-anchor` falls back to the browser's centred default.

## Options

```ts
tooltip(); // that's the whole API
```

The integration has nothing to configure: it only injects the stylesheet. Everything else lives in attributes and CSS custom properties.

## Customisation

Tune per element with CSS custom properties (via the component or inline style):

```html
<button data-tooltip="Hi" style="--tooltip-bg: #b9ff57; --tooltip-color: #09090b;">Hover</button>
```

| Variable                | Default                       | Applies to       |
| ----------------------- | ----------------------------- | ---------------- |
| `--tooltip-bg`          | `#18181b`                     | background       |
| `--tooltip-color`       | `#fafafa`                     | text             |
| `--tooltip-border`      | `rgb(255 255 255 / .08)`      | border           |
| `--tooltip-radius`      | `6px`                         | corners          |
| `--tooltip-padding`     | `.375em .625em`               | inner spacing    |
| `--tooltip-font-size`   | `.8125rem`                    | text size        |
| `--tooltip-font-weight` | `500`                         | text weight      |
| `--tooltip-font-family` | `inherit`                     | typeface         |
| `--tooltip-max-width`   | `16rem`                       | wrapping         |
| `--tooltip-offset`      | `8px`                         | gap to trigger   |
| `--tooltip-shadow`      | `0 4px 16px rgb(0 0 0 / .25)` | elevation        |
| `--tooltip-delay`       | `100ms`                       | before showing   |
| `--tooltip-hide-delay`  | `80ms`                        | before hiding    |
| `--tooltip-duration`    | `150ms`                       | fade / slide     |
| `--tooltip-easing`      | `cubic-bezier(.16,1,.3,1)`    | fade / slide     |
| `--tooltip-motion`      | `4px`                         | slide distance   |
| `--tooltip-z`           | `1000`                        | stacking         |

Popovers have the same set with a `--popover-` prefix (`bg`, `color`, `border`, `radius`, `padding`, `shadow`, `offset`, `min-width`, `max-width`, `max-height`, `duration`, `easing`, `motion`).

Everything ships inside `@layer astro-tooltip`, so your own styles always win without specificity battles.

### Theming

These variables are read with fallbacks and never declared by the library, so you can set them on any ancestor and every `[data-tooltip]` descendant picks them up automatically:

```css
/* Global defaults for the whole page */
:root {
  --tooltip-bg: #b9ff57;
  --tooltip-color: #09090b;
}

/* Override for a specific section */
.toolbar {
  --tooltip-radius: 999px;
}
```

**Precedence (highest to lowest):**

1. Inline style on the element — `style="--tooltip-bg: #fff"`
2. Attribute preset on the element — `data-tooltip-theme="light"`
3. Ancestor rule — `:root`, `nav`, `.toolbar`, etc.
4. Built-in default — e.g. `#18181b`

### Theme presets

```html
<button data-tooltip="Copy a public link" data-tooltip-theme="light">Share</button>
```

```astro
<Tooltip as="button" text="Copy a public link" theme="light">Share</Tooltip>
```

| Value   | Look                                  |
| ------- | ------------------------------------- |
| `dark`  | near-black, light text — **default**  |
| `light` | near-white, dark text                 |

Popovers take the same values via `data-popover-theme` / the `theme` prop. Sugar over `--tooltip-bg`, `--tooltip-color` and `--tooltip-border`. Setting the variables directly always wins.

### Delay presets

```html
<button data-tooltip="Right away" data-tooltip-delay="instant">…</button>
```

```astro
<Tooltip as="button" text="Right away" delay="instant">…</Tooltip>
```

| Value     | `--tooltip-delay`   |
| --------- | ------------------- |
| `instant` | `0ms`               |
| `short`   | `100ms` (= default) |
| `long`    | `500ms`             |

Sugar over `--tooltip-delay`. The inline var always wins.

### Size presets

```html
<button data-tooltip="Bigger text" data-tooltip-size="large">…</button>
```

```astro
<Tooltip as="button" text="Bigger text" size="large">…</Tooltip>
```

| Value   | `--tooltip-font-size` |
| ------- | --------------------- |
| `small` | `0.75rem`             |
| —       | `0.8125rem` (= default) |
| `large` | `0.9375rem`           |

Sugar over `--tooltip-font-size`. The inline var always wins.

### Forced open

```html
<button data-tooltip="Click here to start" data-tooltip-open>Start</button>
```

```astro
<Tooltip as="button" text="Click here to start" open>Start</Tooltip>
```

Keeps the tooltip visible without hover or focus. Handy for docs, demos and onboarding.

## Accessibility

The tooltip is drawn with `content: attr(data-tooltip) / ""` — the empty alt text keeps it out of the trigger's accessible name, so a `Save` button with a tooltip is still announced as "Save". `<Tooltip as="…">` renders a hidden description and `aria-describedby` at build time, so screen readers announce the tooltip text (with the raw attribute, add your own `aria-describedby` if the text matters). Tooltips show on `:focus-visible`, react to hover only on devices that really hover (no sticky tooltips on touch), stay open while the pointer moves onto them, and users with `prefers-reduced-motion: reduce` get no movement. This is built into the CSS, not bolted on — there's no configuration to forget.

The honest trade-off of zero JS: CSS can't listen for keys, so **Escape doesn't hide a hover tooltip** — moving the pointer away or blurring does. Popovers *do* close on Escape, natively. Keep tooltip text short and non-interactive; for links or buttons inside, use a `<Popover>`.

## Browser support

Tooltips work in every browser. The anchored layer needs [CSS anchor positioning](https://caniuse.com/css-anchor-positioning) plus `anchor-scope`; popovers need the [Popover API](https://caniuse.com/mdn-api_htmlelement_popover) (Baseline since 2024). Support for anchor positioning has been moving fast — **check caniuse for the current state** before relying on flipping for a specific audience.

- Browser with anchor positioning → tooltips flip and escape `overflow: hidden`; popovers sit next to their trigger.
- Browser without it → classic CSS tooltips; popovers open centred.
- Either way → the same markup, zero JS, nothing broken.

## How it works

All the logic lives in one stylesheet. The base rules position `[data-tooltip]::after` absolutely inside its trigger — the classic CSS tooltip, valid everywhere. Inside `@supports (anchor-scope: all)` the same pseudo-element becomes `position: fixed` and anchors to its own trigger (`anchor-scope` keeps every trigger separate), and `position-try-fallbacks` flips it when it doesn't fit. Popovers are plain native `[popover]` elements: `position-area` places the panel when it has a `position-anchor`, and `@starting-style` animates the entrance. The Astro components do the rest at build time — unique ids, anchors and `aria-describedby` — so there's never a script to ship, hydrate or re-initialise.

## License

MIT © Nicolás Picotto
