import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const after = (page: Page, sel: string, prop: string) =>
  page.evaluate(
    ([s, p]) => getComputedStyle(document.querySelector(s)!, "::after").getPropertyValue(p),
    [sel, prop] as const,
  );

const anchored = (page: Page) =>
  page.evaluate(() => CSS.supports("anchor-scope: all") && CSS.supports("position-try-fallbacks: flip-block"));

/**
 * A ::after has no DOM box to measure, but hit-testing it returns its
 * originating element. Scan straight up from the trigger: the first point
 * (outside the trigger's own box) that hits the trigger is the tooltip's
 * bottom edge; keep going to find its top. Returns null if there's no
 * tooltip above the trigger.
 */
const tooltipAbove = (page: Page, sel: string, range = 120) =>
  page.evaluate(
    ([s, r]) => {
      const el = document.querySelector(s)!;
      const box = el.getBoundingClientRect();
      const x = box.left + box.width / 2;
      let bottom: number | null = null;
      let top: number | null = null;
      for (let y = box.top - 1; y > box.top - r; y--) {
        const hit = document.elementFromPoint(x, y) === el;
        if (hit && bottom === null) bottom = y;
        if (hit) top = y;
        else if (bottom !== null) break;
      }
      return bottom === null ? null : { x, top: top!, bottom, middle: (top! + bottom) / 2 };
    },
    [sel, range] as const,
  );

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("ships zero <script> tags", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toContain("<script");
});

test("hover shows the tooltip, leaving hides it", async ({ page }) => {
  await page.hover("#t-top");
  await expect.poll(() => after(page, "#t-top", "opacity")).toBe("1");
  await page.mouse.move(5, 790);
  await expect.poll(() => after(page, "#t-top", "opacity")).toBe("0");
});

test("keyboard focus shows the tooltip", async ({ page, browserName }) => {
  let reached = false;
  for (let i = 0; i < 10 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate(() => document.activeElement?.id === "t-top");
  }
  test.skip(!reached && browserName === "webkit", "WebKit doesn't Tab to buttons by default");
  expect(reached).toBe(true);
  await expect.poll(() => after(page, "#t-top", "opacity")).toBe("1");
});

test("hover bridge: the pointer can cross the gap onto the tooltip", async ({ page, browserName }) => {
  // WebKit bug (Safari 26/27): a ::after positioned with anchor() insets or
  // position-try-fallbacks runs no CSS transitions, so there's no hide delay
  // to bridge the gap. Expected failure: this starts "passing unexpectedly"
  // (and fails CI) the day WebKit fixes it — then delete this line.
  test.fail(browserName === "webkit" && (await anchored(page)), "WebKit: no transitions on anchor-positioned ::after");
  await page.locator("#t-bridge").scrollIntoViewIfNeeded();
  await page.hover("#t-bridge");
  await expect.poll(() => after(page, "#t-bridge", "opacity")).toBe("1");
  const tip = await tooltipAbove(page, "#t-bridge");
  expect(tip).not.toBeNull();
  await page.mouse.move(tip!.x, tip!.middle, { steps: 4 });
  await page.waitForTimeout(500);
  expect(await after(page, "#t-bridge", "opacity")).toBe("1");
});

test("nested triggers: only the innermost tooltip shows", async ({ page }) => {
  await page.locator("#t-nest-inner").scrollIntoViewIfNeeded();
  await page.hover("#t-nest-inner");
  await expect.poll(() => after(page, "#t-nest-inner", "opacity")).toBe("1");
  await expect.poll(() => after(page, "#t-nest-outer", "opacity")).toBe("0");
});

test("the user's positioning wins over the library layer", async ({ page }) => {
  const pos = await page.evaluate(() => getComputedStyle(document.getElementById("t-abs")!).position);
  expect(pos).toBe("absolute");
});

test("hidden tooltips never cause horizontal scroll", async ({ page }) => {
  await page.waitForTimeout(400); // let any hide transition settle
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("inside a transformed ancestor the tooltip sits above its trigger", async ({ page }) => {
  await page.locator("#t-xform").scrollIntoViewIfNeeded();
  await page.hover("#t-xform");
  await expect.poll(() => after(page, "#t-xform", "opacity")).toBe("1");
  expect(await tooltipAbove(page, "#t-xform")).not.toBeNull();
});

test("anchored layer: the tooltip escapes overflow:hidden", async ({ page }) => {
  test.skip(!(await anchored(page)), "classic layer: clipping is a documented limitation");
  await page.locator("#t-clip").scrollIntoViewIfNeeded();
  await page.hover("#t-clip");
  await expect.poll(() => after(page, "#t-clip", "opacity")).toBe("1");
  // A clipped tooltip would end at the box's top edge; an escaped one
  // extends past it.
  const tip = await tooltipAbove(page, "#t-clip");
  const boxTop = await page.evaluate(() => document.getElementById("t-clip")!.parentElement!.getBoundingClientRect().top);
  expect(tip).not.toBeNull();
  expect(tip!.top).toBeLessThan(boxTop - 4);
});

test("popover: opens on click, closes on Escape and on click outside", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Component popover" });
  const panel = page.locator(`#${await trigger.getAttribute("popovertarget")}`);
  const isOpen = () => panel.evaluate((el) => el.matches(":popover-open"));

  await trigger.click();
  await expect.poll(isOpen).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(isOpen).toBe(false);

  await trigger.click();
  await expect.poll(isOpen).toBe(true);
  await page.mouse.click(1270, 790);
  await expect.poll(isOpen).toBe(false);
});

test("anchored popover opens next to its trigger", async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports("position-area: bottom"));
  test.skip(!supported, "no anchor positioning: popovers open centred by design");
  const trigger = page.getByRole("button", { name: "Odd id" });
  await trigger.click();
  const panel = page.locator('[id="my.popover id"]');
  const [t, p] = [await trigger.boundingBox(), await panel.boundingBox()];
  expect(p!.y).toBeGreaterThanOrEqual(t!.y + t!.height);
  expect(p!.y - (t!.y + t!.height)).toBeLessThan(24);
});

test("no accessibility violations (axe)", async ({ page }) => {
  // The playground's raw demo link uses the UA's default blue on a dark page;
  // contrast of the demo page itself isn't what we're testing.
  const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
});
