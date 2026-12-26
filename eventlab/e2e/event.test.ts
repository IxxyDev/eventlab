import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("should open the selected event from the catalog", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("link", {
      name: "Свет на сцене: от пульта до прожектора",
      exact: true,
    })
    .click();

  await expect(page).toHaveURL("/events/stage-lighting");
  await expect(
    page.getByRole("heading", {
      name: "Свет на сцене: от пульта до прожектора",
      level: 1,
      exact: true,
    }),
  ).toBeVisible();
});

test("should switch the current event from Russian to Arabic", async ({
  page,
}) => {
  await page.goto("/ru/events/stage-lighting?utm_source=telegram");

  await page.getByRole("link", { name: "العربية", exact: true }).click();

  await expect(page).toHaveURL("/ar/events/stage-lighting?utm_source=telegram");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Свет на сцене: от пульта до прожектора",
      exact: true,
    }),
  ).toBeVisible();
});

test("should apply the selected theme and keep it after reload", async ({
  page,
}) => {
  await page.goto("/");
  const picker = page.getByRole("combobox", { name: "Theme" });
  const root = page.locator("html");
  await expect(picker).toHaveValue("system");

  await picker.selectOption("dark");
  await expect(root).toHaveCSS("color-scheme", "dark");
  await page.reload();

  await expect(picker).toHaveValue("dark");
  await expect(root).toHaveAttribute("data-theme", "dark");
});

for (const path of ["/", "/ar"]) {
  test(`should have no accessibility violations in the catalog at ${path}`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.getByRole("heading", { level: 1 }).waitFor();

    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}

test.describe("server responses", () => {
  test.use({ javaScriptEnabled: false });

  test("should render the saved dark theme without JavaScript", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: "theme", value: "dark", url: new URL("/", baseURL).href },
    ]);

    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const picker = page.getByRole("combobox", { name: "Theme" });
    await expect(picker).toHaveValue("dark");
    await expect(picker).toBeDisabled();
  });

  for (const { path, heading } of [
    { path: "/", heading: "Events" },
    { path: "/ru", heading: "Мероприятия" },
    { path: "/zh", heading: "活动" },
    { path: "/ar", heading: "الفعاليات" },
    { path: "/he", heading: "אירועים" },
  ]) {
    test(`should render the catalog heading for ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    });
  }

  for (const path of ["/ar", "/he"]) {
    test(`should render ${path} right to left`, async ({ page }) => {
      await page.goto(path);

      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    });
  }

  test("should declare Arabic as the catalog language on /ar", async ({
    page,
  }) => {
    await page.goto("/ar");

    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test("should show the Arabic catalog title on /ar", async ({ page }) => {
    await page.goto("/ar");

    await expect(page).toHaveTitle("الفعاليات – EventLab");
  });

  test("should translate the organizer label without changing the organizer name", async ({
    page,
  }) => {
    await page.goto("/ar");

    await expect(
      page.getByText("الجهة المنظمة: Лаборатория света «Луч»", { exact: true }),
    ).toBeVisible();
  });

  test("should include the event title in the document title", async ({
    page,
  }) => {
    await page.goto("/events/stage-lighting");

    await expect(page).toHaveTitle(
      "Свет на сцене: от пульта до прожектора – EventLab",
    );
  });

  test("should include the event description in the metadata", async ({
    page,
  }) => {
    await page.goto("/events/stage-lighting");

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Соберём световую партитуру для короткого номера и разберём, как пульт управляет приборами.",
    );
  });

  test("should share the event URL without query parameters", async ({
    page,
    baseURL,
  }) => {
    await page.goto("/events/stage-lighting?utm_source=telegram");

    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      new URL("/events/stage-lighting", baseURL).href,
    );
  });

  test("should render the catalog without JavaScript", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("link", {
        name: "Свет на сцене: от пульта до прожектора",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("should render the event without JavaScript", async ({ page }) => {
    await page.goto("events/stage-lighting");

    await expect(
      page.getByRole("heading", {
        name: "Свет на сцене: от пульта до прожектора",
        level: 1,
        exact: true,
      }),
    ).toBeVisible();
  });

  test("should return HTTP 404 for a missing event", async ({ request }) => {
    const response = await request.get("events/vinyl-mastering");

    expect(response.status()).toEqual(404);
  });

  test("should keep Arabic when opening an event from the catalog", async ({
    page,
  }) => {
    await page.goto("/ar");

    await page
      .getByRole("link", {
        name: "Свет на сцене: от пульта до прожектора",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL("/ar/events/stage-lighting");
  });

  test("should keep Arabic when returning to the catalog from an event", async ({
    page,
  }) => {
    await page.goto("/ar/events/stage-lighting");

    await page
      .getByRole("link", { name: "جميع الفعاليات", exact: true })
      .click();

    await expect(page).toHaveURL("/ar");
  });

  test("should keep Arabic when returning to the catalog from a missing event", async ({
    page,
  }) => {
    await page.goto("/ar/events/vinyl-mastering");

    await page
      .getByRole("link", { name: "جميع الفعاليات", exact: true })
      .click();

    await expect(page).toHaveURL("/ar");
  });
});
