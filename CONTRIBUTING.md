# Contributing to astro-tooltip

Thanks for helping out! This is a small, focused library — the goal is to stay tiny, predictable and **JavaScript-free**.

## Setup

```sh
npm install
npm run build
```

## Develop & test

There's no unit-test suite; the **playground is the test**. After any change to `src/` or the components:

```sh
npm run build
cd playground && npm install && npm run build
grep -oE '<(script|style|link)[^>]*>' dist/index.html
```

The build must ship a stylesheet and **zero** `<script>` tags. Then `npx astro preview` and check the edge cases on the page (viewport edges, `overflow: hidden`, popovers with and without an anchor).

To check the fallback, test in a browser without CSS anchor positioning, or delete the `@supports (anchor-scope…)` / `@supports (position-area…)` rules from the stylesheet in DevTools.

## Ground rules

- **Zero runtime JS.** No scripts, not even optional ones. Build-time work in the `.astro` components is fine.
- Anything that depends on anchor positioning stays inside `@supports`. The base rules must work in every browser.
- Hidden/animated states for popovers stay inside `@supports selector(:popover-open)`, so content can never get stuck invisible.
- Motion only inside `@media (prefers-reduced-motion: no-preference)`.
- All styles live in `@layer astro-tooltip`.

## Pull requests

- Keep PRs focused.
- Run `npm run typecheck` and the smoke test before pushing.
- Add a changeset: `npx changeset` (pick the bump, write one line). PRs without a changeset won't trigger a release.

## License

By contributing you agree your contributions are licensed under the MIT license.
