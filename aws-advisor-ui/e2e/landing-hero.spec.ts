import { expect, test } from "@playwright/test";

test("landing motion respects reduced motion, including a matchMedia mock", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const result = original(query);
      if (query.includes("prefers-reduced-motion")) {
        Object.defineProperty(result, "matches", { value: query.includes(": reduce)") });
      }
      return result;
    };
  });
  await page.goto("/");
  await expect(page.getByRole("img", { name: /Example architecture/ })).toBeVisible();
  const motionState = () => page.evaluate(() => ({
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    grid: getComputedStyle(document.querySelector(".landing-blueprint")!, "::before").animationName,
    connectors: [...document.querySelectorAll(".landing-connectors path")].map((element) => getComputedStyle(element).animationName),
    frames: [...document.querySelectorAll(".landing-service, .landing-scaling-group")].map((element) => getComputedStyle(element, "::after").animationName),
  }));
  const reduced = await motionState();
  expect(reduced.reduced).toBe(true);
  expect([reduced.grid, ...reduced.connectors, ...reduced.frames].every((name) => name === "none")).toBe(true);

  // CSS media queries still respond to an OS preference change independently
  // of JS: the diagram needs no matchMedia listeners or animation loops.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const animated = await motionState();
  expect(animated.grid).toBe("landing-grid-drift");
  expect(animated.connectors.every((name) => name === "landing-flow-dash")).toBe(true);
  expect(animated.frames).toContain("landing-frame-pulse");
  const icons = await page.locator(".landing-service img").evaluateAll((elements) => elements.map((element) => {
    const style = getComputedStyle(element);
    return { opacity: style.opacity, transform: style.transform, filter: style.filter, animation: style.animationName };
  }));
  expect(icons).toHaveLength(6);
  expect(icons.every((icon) => icon.opacity === "1" && icon.transform === "none" && icon.filter === "none" && icon.animation === "none")).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".landing-blueprint")).toBeHidden();
});

for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]]) {
  test(`landing fits ${width}x${height} with the form before the hero`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".landing-service img")).toHaveCount(6);
    const layout = await page.evaluate(() => {
      const form = document.querySelector("form")!.getBoundingClientRect();
      const hero = document.querySelector(".landing-architecture")!.getBoundingClientRect();
      const run = document.querySelector('button[type="submit"]')!.getBoundingClientRect();
      return { width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, formBottom: form.bottom, formRight: form.right, heroTop: hero.top, heroLeft: hero.left, runBottom: run.bottom };
    });
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width);
    if (width >= 1024) expect(layout.heroLeft).toBeGreaterThan(layout.formRight);
    else expect(layout.heroTop).toBeGreaterThan(layout.formBottom);
    if (width === 390) expect(layout.runBottom).toBeLessThanOrEqual(height);
  });
}
