import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const widths = [320, 390, 768, 1024, 1440, 1920];
const repos = [
  {
    id: 1,
    name: "DocQuery",
    html_url: "https://github.com/Vinithsaireddy/DocQuery",
    description: "Document retrieval and answers.",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-12-01T00:00:00Z",
  },
];
test.beforeEach(async ({ page }) => {
  await page.route("https://api.github.com/users/Vinithsaireddy/repos**", (r) =>
    r.fulfill({ json: repos }),
  );
});
for (const width of widths)
  test(`responsive and accessible at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(
      page.getByRole("heading", { name: "VINITH", exact: true }),
    ).toBeVisible();
    await expect(page.locator("canvas")).toHaveAttribute(
      "data-star-count",
      String(width < 640 ? 95 : width < 1024 ? 190 : 300),
    );
    for (const id of [
      "about",
      "skills",
      "experience",
      "projects",
      "github",
      "education",
      "contact",
    ]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id}`)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await expect(page.locator(".repo-card")).toHaveCount(1);
    expect(
      await page
        .locator("img")
        .evaluateAll((imgs) =>
          imgs.every((i) => i.complete && i.naturalWidth > 0),
        ),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({
      path: `../qa/portfolio-${width}.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
    await expect(page.locator("body")).not.toContainText(
      /Punith|Locobuzz|Nippon|11.5 LPA/,
    );
  });
test("skills keyboard interaction, category filter, animation controls and persistence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/#skills");
  const node = page.getByRole("button", {
    name: "Explore Python",
    exact: true,
  });
  await node.focus();
  await expect(page.locator(".skill-details h3")).toHaveText("Python");
  const ring = node.locator("..");
  await expect(ring).toHaveCSS("animation-play-state", "paused");
  await page.keyboard.press("Enter");
  await expect(node).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Frontend", exact: true }).click();
  await expect(page.locator(".skill-category")).toHaveCount(1);
  await expect(node).toHaveClass(/nonmatching/);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("button", { name: "Pause orbits", exact: true }).click();
  await expect(page.locator(".orbit-canvas")).toHaveAttribute(
    "data-running",
    "false",
  );
  await page
    .getByRole("button", { name: "Resume orbits", exact: true })
    .click();
  await expect(page.locator(".orbit-canvas")).toHaveAttribute(
    "data-running",
    "true",
  );
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("Pause animations");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
});
test("contact actions, clipboard success/failure and command navigation", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#contact");
  const dock = page.getByRole("navigation", {
    name: "Contact and social actions",
  });
  await expect(dock.getByRole("link", { name: "Call Me" })).toHaveAttribute(
    "href",
    "tel:+918310179438",
  );
  await expect(dock.getByRole("link", { name: "Email Me" })).toHaveAttribute(
    "href",
    "mailto:gvinith2005@gmail.com",
  );
  const resume = await dock
    .getByRole("link", { name: "Download Resume" })
    .getAttribute("href");
  const response = await page.request.get(resume!);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0, 4).toString()).toBe("%PDF");
  await dock.getByRole("button", { name: "Copy Number" }).click();
  await expect(page.locator(".toast[role=status]")).toContainText(
    "Phone number copied",
  );
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "+91 8310179438",
  );
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: () => Promise.reject(new Error("Denied")),
      configurable: true,
    }),
  );
  await dock.getByRole("button", { name: "Copy Number" }).click();
  await expect(page.locator(".toast[role=status]")).toContainText(
    "Copy unavailable. Phone number: +91 8310179438",
  );
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("combobox").fill("education");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("#education")).toBeFocused();
  await page.getByRole("button", { name: "Open command palette" }).click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open command palette" }),
  ).toBeFocused();
});
test("dock magnifies on desktop and stays static on mobile or reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#contact");
  const first = page.locator(".dock-item").first();
  await first.hover();
  await expect
    .poll(async () => (await first.boundingBox())!.width)
    .toBeGreaterThan(60);
  await page.mouse.move(1, 1);
  await expect
    .poll(async () => Math.round((await first.boundingBox())!.width))
    .toBe(48);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await first.hover();
  await expect(first).toHaveCSS("width", "48px");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await first.hover();
  await expect(first).toHaveCSS("width", "48px");
});
test("liquid glass dock navigation, tiny-screen skills, and GitHub failure/retry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.route("https://api.github.com/users/Vinithsaireddy/repos**", (r) =>
    r.fulfill({ status: 503, json: { message: "Unavailable" } }),
  );
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(nav).toBeVisible();
  await nav.getByRole("button", { name: "Skills" }).click();
  await expect(nav.getByRole("button", { name: "Skills" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(page.locator(".orbit-canvas")).toHaveCount(0);
  await expect(page.locator(".skill-list-button")).toHaveCount(36);
  await page.locator("#github").scrollIntoViewIfNeeded();
  await expect(
    page.getByText("GitHub’s repository data is unavailable"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View GitHub profile" }),
  ).toHaveAttribute("href", "https://github.com/Vinithsaireddy");
  await page.route("https://api.github.com/users/Vinithsaireddy/repos**", (r) =>
    r.fulfill({ json: repos }),
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".repo-card")).toHaveCount(1);
});

test("starfield renders increased stars and spawns shooting stars over time", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const canvas = page.locator(".animated-background canvas");
  await expect(canvas).toHaveAttribute("data-star-count", "300");
  await expect
    .poll(
      () =>
        canvas.evaluate((el) =>
          Number(el.getAttribute("data-shooting-count") ?? "0"),
        ),
      { timeout: 18000 },
    )
    .toBeGreaterThanOrEqual(2);
  expect(errors).toEqual([]);
});

test("reduced motion keeps starfield static with zero shooting stars", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.locator(".animated-background canvas");
  await expect(canvas).toHaveAttribute("data-star-count", "300");
  await page.waitForTimeout(2000);
  await expect(canvas).toHaveAttribute("data-shooting-count", "0");
});

test("hero stroke draw animation, liquid glass dock rapid switch, and light theme a11y", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator("[data-stroke-draw='VINITH']");
  await expect(hero).toBeVisible();
  await expect(hero).toHaveAttribute("data-phase", "filled", { timeout: 6000 });
  // Hover-to-drain and smooth refill on leave
  await hero.hover();
  await expect(hero).toHaveAttribute("data-phase", "draining", { timeout: 3000 });
  await page.mouse.move(10, 10);
  await expect(hero).toHaveAttribute("data-phase", "filled", { timeout: 5000 });
  // Liquid glass dock rapid switching & continuous spring travel (never snaps/teleports)
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  const readLensX = () =>
    page.locator(".lgt-lens").evaluate((el) => {
      const m = el.style.transform.match(/translate3d\(([-\d.]+)px/);
      return m ? parseFloat(m[1]) : 0;
    });
  const startX = await readLensX();
  await nav.getByRole("button", { name: "Projects" }).click();
  await page.waitForTimeout(90);
  const midX = await readLensX();
  await page.waitForTimeout(900);
  const endX = await readLensX();
  expect(midX).toBeGreaterThan(startX + 10);
  expect(midX).toBeLessThan(endX - 5);
  expect(Math.abs(endX - startX)).toBeGreaterThan(100);
  // Rapid switching mid-flight preserves continuity
  await nav.getByRole("button", { name: "Skills" }).click();
  await nav.getByRole("button", { name: "Experience" }).click();
  await nav.getByRole("button", { name: "Projects" }).click();
  await expect(nav.getByRole("button", { name: "Projects" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  // Keyboard arrow navigation
  await nav.getByRole("button", { name: "Projects" }).press("ArrowRight");
  await expect(nav.getByRole("button", { name: "Experience" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  // Switch to light mode and verify zero WCAG AA violations
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  for (const id of [
    "about",
    "skills",
    "experience",
    "projects",
    "github",
    "education",
    "contact",
  ]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(200);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("hero displays core technical skills and light/dark toggle persists", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-skills li")).toHaveText([
    "React & TypeScript",
    "React Native & Android",
    "Node.js & Spring Boot",
  ]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Open command palette" }).click();
  await page.getByRole("combobox").fill("theme");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
