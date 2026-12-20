import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

// The first eight are also shown on the page itself, beside the live version of each check.

test("Every picture loads", async ({ page }) => {
  const pictures = page.locator("main img");
  await expect(pictures).not.toHaveCount(0);

  for (const picture of await pictures.all()) {
    await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
  }
});

test("Platform totals match the marks in the table", async ({ page }) => {
  for (const total of await page.locator("[data-total]").all()) {
    const platform = await total.getAttribute("data-total");
    const marks = await page.locator(`[data-mark="${platform}"]`).count();

    await expect(total).toHaveText(String(marks));
  }
});

test("Every job starts before it ends", async ({ page }) => {
  const jobs = await page.locator("[data-years]").allTextContents();
  expect(jobs.length).toBeGreaterThan(0);

  for (const years of jobs) {
    const [start, end = start] = years.split("-").map(Number);
    expect(start).toBeLessThanOrEqual(end);
  }
});

test("No text keys are left on the page", async ({ page }) => {
  await expect(page.locator("main")).not.toContainText(/[A-Z]+_[A-Z]+/);
});

test("Menu links lead to real sections", async ({ page }) => {
  const links = page.getByRole("navigation").getByRole("link");
  await expect(links).toHaveCount(5);

  for (const link of await links.all()) {
    const section = await link.getAttribute("href");
    await link.click();
    await expect(page.locator(section!)).toBeInViewport();
  }
});

test("Images have descriptions", async ({ page }) => {
  await expect(page.locator("img:not([alt])")).toHaveCount(0);
});

test("Form fields have labels", async ({ page }) => {
  for (const label of ["Name", "Email", "Message"]) {
    await expect(page.getByLabel(label, { exact: true })).toBeEditable();
  }
});

test("Nothing spills off this screen", async ({ page }) => {
  const spill = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });
  expect(spill).toBeLessThanOrEqual(0);
});

test("The automated player catches every bug in the headline", async ({ page }) => {
  await page.getByRole("button", { name: "Let a test play it" }).click();
  await expect(page.getByText(/The test caught all four in/)).toBeVisible({ timeout: 30_000 });
});

test("A planted bug is reported, then fixed", async ({ page }) => {
  const total = page.locator('[data-total="ps5"]');
  await page.getByRole("button", { name: "Start the bug hunt" }).click();
  await expect(total).toHaveText("5");

  await total.click();
  await expect(page.getByRole("dialog")).toContainText("PS5 total doesn't match the table");
  await expect(total).toHaveText("4");
});

test("The page's own tests notice the planted bugs", async ({ page }) => {
  await page.getByRole("button", { name: "Start the bug hunt" }).click();

  // The first bug is the button itself. The keyboard still reaches it.
  await page.getByRole("button", { name: "Run the tests" }).press("Enter");
  await page.getByRole("button", { name: "Keep hunting" }).click();
  await page.getByRole("button", { name: "Run the tests" }).press("Enter");

  await expect(page.getByText("4 failed, 4 passed.")).toBeVisible();
});

test("Reviewing the AI's tests gives a score", async ({ page }) => {
  const review = page.locator("#review");
  for (const answer of ["Send it back", "Keep it", "Send it back"]) {
    await review.getByRole("button", { name: answer }).click();
    await review.getByRole("button", { name: /Next test|See your score/ }).click();
  }
  await expect(review.getByText("You made the right call on 3 of 3")).toBeVisible();
});

test("An empty message is not sent", async ({ page }) => {
  let sent = 0;
  await page.route("https://formspree.io/**", (route) => {
    sent += 1;
    return route.fulfill({ json: {} });
  });

  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  expect(sent).toBe(0);
});
