/*
 * Build-time helpers shared by Tooltip.astro and Popover.astro.
 * They run during the server render only; nothing here reaches the client.
 */

/** Normalises Astro's `style` prop (string or object) to a CSS declaration string. */
export function toStyle(value: unknown): string {
  if (value == null || value === false || value === "") return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v != null && v !== false && v !== "")
      .map(([k, v]) => {
        const prop = k.startsWith("--") ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        return `${prop}:${v}`;
      })
      .join(";");
  }
  return String(value);
}

/** Joins CSS declaration strings, skipping empty ones. */
export function joinStyles(...parts: unknown[]): string | undefined {
  return parts.map(toStyle).filter(Boolean).join(";") || undefined;
}

const COUNTER = Symbol.for("astro-tooltip.id");

/**
 * Deterministic, per-page unique id. The counter lives on `Astro.locals`, so it
 * restarts on every page render: builds are reproducible (no Math.random) and
 * ids don't depend on the order other pages were rendered in.
 */
export function nextId(locals: object, prefix: string): string {
  const store = locals as Record<symbol, number>;
  store[COUNTER] = (store[COUNTER] ?? 0) + 1;
  return `${prefix}-${store[COUNTER]}`;
}

/** Makes any string safe to use after `--` in a CSS dashed-ident. */
export function toIdent(value: string): string {
  return value.replace(/[^\w-]/g, "_");
}
