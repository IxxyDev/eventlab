import { describe, expect, it } from "vitest";
import { m } from "#lib/paraglide/messages.js";

describe("event_available_seats", () => {
  it.each([
    [1, "Осталось 1 свободное место"],
    [2, "Осталось 2 свободных места"],
    [5, "Осталось 5 свободных мест"],
    [11, "Осталось 11 свободных мест"],
    [21, "Осталось 21 свободное место"],
  ] as const)(
    "should show the Russian seat count for %i",
    (count, expected) => {
      const message = m.event_available_seats({ count }, { locale: "ru" });

      expect(message).toEqual(expected);
    },
  );
});
