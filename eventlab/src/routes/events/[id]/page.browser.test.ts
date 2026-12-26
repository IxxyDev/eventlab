import { beforeEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import type { EventDetails } from "#lib/features/event/types.ts";
import Page from "./+page.svelte";

const access = {
  id: "9c55e2a7-3f6c-4b9e-8a41-0d7f2b1c6e30",
  accessToken: "q7Vd2LxN9tRb4KsY1mPz8WcF3hJg6TaE0uQoXi5nDwM",
};

describe("Event page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should link back to the catalog", async () => {
    renderComponent();

    await expect
      .element(page.getByRole("link", { name: "All events" }))
      .toHaveAttribute("href", "/");
  });

  it("should show the event organizer", async () => {
    renderComponent(
      createEvent({ organizationName: "Лаборатория света «Луч»" }),
    );

    await expect
      .element(page.getByText("Organizer: Лаборатория света «Луч»"))
      .toBeVisible();
  });

  it("should register for the shown event", async () => {
    const fetchMock = mockFetch(respondWithRegistration, keepWaiting);
    renderComponent(createEvent({ id: "stage-lighting" }));

    await registerAnna();

    const [[address]] = fetchMock.mock.calls;
    expect(address).toEqual(
      "http://localhost:8080/api/events/stage-lighting/registrations",
    );
  });

  it("should show that seats are being refreshed after registration", async () => {
    mockFetch(respondWithRegistration, keepWaiting);
    renderComponent();

    await registerAnna();

    await expect
      .element(page.getByText("Updating seat availability…"))
      .toBeVisible();
  });

  it("should offer to refresh seats when the refresh fails", async () => {
    mockFetch(respondWithRegistration, loseResponse);
    renderComponent();

    await registerAnna();

    await expect
      .element(page.getByRole("button", { name: "Refresh seat availability" }))
      .toBeVisible();
  });
});

type RespondToRequest = () => Promise<Response>;

function mockFetch(...responses: RespondToRequest[]) {
  const fetchMock = vi.fn<typeof fetch>();

  for (const respond of responses) {
    fetchMock.mockImplementationOnce(respond);
  }

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

function renderComponent(event = createEvent()) {
  render(Page, {
    params: { id: event.id },
    data: {
      event,
      canonicalUrl: `http://localhost:5173/events/${event.id}`,
      theme: "system",
    },
  });
}

function createEvent(overrides: Partial<EventDetails> = {}): EventDetails {
  return {
    id: "sound-workshop",
    organizationName: "Школа звукорежиссуры «Микшер»",
    title: "Как устроен звук на концерте",
    description: "Разберём путь звука от микрофона до колонок.",
    startsAt: "2026-11-14T15:00:00Z",
    endsAt: "2026-11-14T17:00:00Z",
    timeZone: "Europe/Moscow",
    venue: "Пространство «Сцена», зал № 2",
    capacity: 20,
    availableSeats: 20,
    registrationOpen: true,
    ...overrides,
  };
}

async function respondWithRegistration(): Promise<Response> {
  return Response.json({
    registration: {
      id: access.id,
      name: "Анна",
      email: "anna@example.com",
    },
    accessToken: access.accessToken,
  });
}

async function loseResponse(): Promise<Response> {
  throw new TypeError("Failed to fetch");
}

function keepWaiting(): Promise<Response> {
  return new Promise(() => {});
}

async function registerAnna() {
  await page.getByRole("textbox", { name: "Name" }).fill("Анна");
  await page.getByRole("textbox", { name: "Email" }).fill("anna@example.com");
  await page.getByRole("button", { name: "Register" }).click();
}
