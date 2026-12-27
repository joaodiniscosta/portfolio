import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Scrolls to the end the way a person does, so that everything has come into view. */
async function readItAll(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 120));
    }
  });
}

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.errors = errors;
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-stage", /in|done/);
});

test.afterEach(({ page }) => expect(page.errors).toEqual([]));

test("everything has arrived by the end of the page, and nothing is wider than the screen", async ({ page }) => {
  await readItAll(page);
  await expect(page.locator(".arrives")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Leave your mark" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the CV opens", async ({ page, request }) => {
  const href = await page.getByRole("link", { name: "Read my CV" }).getAttribute("href");
  const cv = await request.get(href);
  expect(cv.ok()).toBe(true);
  expect(cv.headers()["content-type"]).toContain("pdf");
});

test("the UV lamp stays on after a reload", async ({ page }) => {
  await page.getByRole("button", { name: /lamp/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-lamp", "on");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-lamp", "on");
});

test("a demo opens over the page, and Esc closes it", async ({ page }) => {
  await page.route("**/*.mp4", (route) => route.abort());
  await page.getByRole("button", { name: "Demo of Taut" }).click();
  const demo = page.getByRole("dialog", { name: "Demo of Taut" });
  await expect(demo).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(demo).toBeHidden();
  page.errors.length = 0; // the video that was refused above
});

test("the menu of the phone goes to a section and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the links are always there on a computer");
  await page.getByRole("button", { name: /menu/i }).click();
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page.locator("html")).not.toHaveClass(/menu-open/);
  await expect(page.getByRole("heading", { name: "Leave your mark" })).toBeInViewport();
});

for (const lamp of ["off", "on"]) {
  test(`accessible with the lamp ${lamp}`, async ({ page }) => {
    await page.evaluate((v) => localStorage.setItem("uv-lamp", v), lamp);
    await page.reload();
    await readItAll(page);
    await expect(page.locator(".arrives")).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}
