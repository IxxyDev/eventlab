import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import type { RegistrationCreatedResponse } from "../src/lib/features/registration/types.ts";
import { resetDatabase } from "./reset-database.ts";

async function fillRegistration(page: Page): Promise<string> {
  const email = `e2e-${crypto.randomUUID()}@example.com`;

  await page.getByRole("textbox", { name: "Имя" }).fill("Анна");
  await page.getByRole("textbox", { name: "Email" }).fill(email);

  return email;
}

async function register(page: Page, eventId: string): Promise<string> {
  await page.goto(`/ru/events/${eventId}`);
  const email = await fillRegistration(page);
  await page.getByRole("button", { name: "Записаться" }).click();
  await page.getByRole("heading", { name: "Вы зарегистрированы" }).waitFor();

  return email;
}

test.beforeEach(resetDatabase);

test("should restore the registration after reload", async ({ page }) => {
  const email = await register(page, "sound-workshop");

  await page.reload();

  const heading = page.getByRole("heading", { name: "Вы зарегистрированы" });
  await expect(heading).toBeVisible();
  await expect(heading).not.toBeFocused();
  await expect(page.getByText(`Email: ${email}`)).toBeVisible();
});

test("should show the form again after cancelling", async ({ page }) => {
  await register(page, "sound-workshop");

  await page.getByRole("button", { name: "Отменить регистрацию" }).click();

  await expect(page.getByText("Регистрация отменена.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Записаться" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Запись на мероприятие" }),
  ).toBeFocused();
});

test("should create one registration when the response is lost", async ({
  page,
}) => {
  let lostRegistrationId: string | null = null;
  await page.route(
    "**/api/events/sound-workshop/registrations",
    async (route) => {
      if (route.request().method() !== "POST" || lostRegistrationId !== null) {
        await route.fallback();
        return;
      }

      const response = await route.fetch();
      const created: RegistrationCreatedResponse = await response.json();
      lostRegistrationId = created.registration.id;
      await route.abort("connectionreset");
    },
  );
  await page.goto("/ru/events/sound-workshop");
  await fillRegistration(page);
  await page.getByRole("button", { name: "Записаться" }).click();
  await page.getByRole("alert").waitFor();

  await page.getByRole("button", { name: "Записаться" }).click();

  await expect(
    page.getByText(`Номер заявки: ${lostRegistrationId}`),
  ).toBeVisible();
});

for (const theme of ["light", "dark"]) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ context, baseURL }) => {
      await context.addCookies([
        {
          name: "theme",
          value: theme,
          url: new URL("/", baseURL).href,
        },
      ]);
    });

    test("should have no accessibility violations on the registration form", async ({
      page,
    }) => {
      await page.goto("/ru/events/sound-workshop");
      await page.getByRole("button", { name: "Записаться" }).waitFor();
      await expect(page.locator("html")).toHaveCSS("color-scheme", theme);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });

    test("should have no accessibility violations after registration", async ({
      page,
    }) => {
      await register(page, "sound-workshop");
      await expect(page.locator("html")).toHaveCSS("color-scheme", theme);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });
  });
}

test("should register for another event with the same email", async ({
  page,
}) => {
  const email = await register(page, "sound-workshop");

  await page.goto("/ru/events/stage-lighting");
  await page.getByRole("textbox", { name: "Имя" }).fill("Анна");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("button", { name: "Записаться" }).click();

  await expect(
    page.getByRole("heading", { name: "Вы зарегистрированы" }),
  ).toBeVisible();
});

test("should explain in Russian when an email is already registered for the same event", async ({
  page,
  browser,
  baseURL,
}) => {
  const email = await register(page, "stage-lighting");
  const otherPage = await browser.newPage({ baseURL });

  try {
    await otherPage.goto("/ru/events/stage-lighting");
    await otherPage.getByRole("textbox", { name: "Имя" }).fill("Анна");
    await otherPage.getByRole("textbox", { name: "Email" }).fill(email);
    await otherPage.getByRole("button", { name: "Записаться" }).click();

    await expect(otherPage.getByRole("alert")).toHaveText(
      "Этот email уже зарегистрирован на мероприятие.",
    );
  } finally {
    await otherPage.close();
  }
});

test("should restore the first registration after registering for another event", async ({
  page,
}) => {
  const email = await register(page, "sound-workshop");
  await register(page, "stage-lighting");

  await page.goto("/ru/events/sound-workshop");

  await expect(
    page.getByText(`Email: ${email}`, { exact: true }),
  ).toBeVisible();
});

test("should restore the second registration after reload", async ({
  page,
}) => {
  await register(page, "sound-workshop");
  const email = await register(page, "stage-lighting");

  await page.reload();

  await expect(
    page.getByText(`Email: ${email}`, { exact: true }),
  ).toBeVisible();
});

test("should keep another event registration after cancelling", async ({
  page,
}) => {
  const email = await register(page, "sound-workshop");
  await register(page, "stage-lighting");

  await page.getByRole("button", { name: "Отменить регистрацию" }).click();
  await page.getByText("Регистрация отменена.", { exact: true }).waitFor();
  await page.goto("/ru/events/sound-workshop");

  await expect(
    page.getByText(`Email: ${email}`, { exact: true }),
  ).toBeVisible();
});

test("should keep the email left to right when registering in Arabic", async ({
  page,
}) => {
  const email = `e2e-${crypto.randomUUID()}@example.com`;
  await page.goto("/ar/events/stage-lighting");
  const emailField = page.getByRole("textbox", { name: "البريد الإلكتروني" });
  await expect(emailField).toHaveCSS("direction", "ltr");
  await page.getByRole("textbox", { name: "الاسم" }).fill("ليلى");
  await emailField.fill(email);

  await page.getByRole("button", { name: "سجّل", exact: true }).click();

  await expect(page.getByRole("heading", { name: "تم تسجيلك" })).toBeVisible();
  const confirmedEmail = page.getByText(email, { exact: true });
  await expect(confirmedEmail).toBeVisible();
  await expect(confirmedEmail).toHaveCSS("direction", "ltr");
});

test("should keep focus on the catalog link when registration completes", async ({
  page,
}) => {
  const link = page.getByRole("link", { name: "Все мероприятия" });
  await page.route(
    "**/api/events/sound-workshop/registrations",
    async (route) => {
      if (route.request().method() === "POST") {
        await link.focus();
      }
      await route.continue();
    },
  );

  await register(page, "sound-workshop");

  await expect(link).toBeFocused();
});

test("should register using the keyboard", async ({ page }) => {
  const email = `e2e-${crypto.randomUUID()}@example.com`;
  await page.goto("/ru/events/sound-workshop");
  await page.getByRole("textbox", { name: "Имя" }).waitFor();
  await page.getByRole("link", { name: "Все мероприятия" }).focus();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "Имя" })).toBeFocused();
  await page.keyboard.insertText("Анна");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  await page.keyboard.insertText(email);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Записаться" })).toBeFocused();
  await page.keyboard.press("Enter");

  const heading = page.getByRole("heading", { name: "Вы зарегистрированы" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(page.getByText(`Email: ${email}`)).toBeVisible();
});
