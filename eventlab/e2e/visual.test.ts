import { expect, test } from "@playwright/test";
import { resetDatabase } from "./reset-database.ts";

test.beforeEach(resetDatabase);

const scenarios = [
  {
    name: "desktop-light",
    path: "/events/sound-workshop",
    formName: "Event registration",
    theme: "light",
    width: 1280,
    height: 900,
  },
  {
    name: "mobile-dark",
    path: "/ru/events/sound-workshop",
    formName: "Запись на мероприятие",
    theme: "dark",
    width: 320,
    height: 800,
  },
  {
    name: "mobile-rtl",
    path: "/ar/events/sound-workshop",
    formName: "التسجيل في الفعالية",
    theme: "light",
    width: 320,
    height: 800,
  },
];

for (const scenario of scenarios) {
  test(`should display the registration form on ${scenario.name}`, async ({
    page,
    context,
    baseURL,
  }) => {
    await page.setViewportSize({
      width: scenario.width,
      height: scenario.height,
    });
    await context.addCookies([
      {
        name: "theme",
        value: scenario.theme,
        url: new URL("/", baseURL).href,
      },
    ]);
    await page.goto(scenario.path);

    const form = page.getByRole("form", {
      name: scenario.formName,
    });

    await expect(form).toHaveScreenshot(`registration-${scenario.name}.png`);
  });
}
