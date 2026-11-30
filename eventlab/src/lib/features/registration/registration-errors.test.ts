import { describe, expect, it } from "vitest";
import { HttpError } from "#lib/shared/api/http.ts";
import { describeRegistrationError } from "./registration-errors.ts";

describe("describeRegistrationError", () => {
  it.each([
    {
      status: 409,
      code: "EMAIL_ALREADY_REGISTERED",
      expected: "This email address is already registered for the event.",
    },
    {
      status: 400,
      code: "INVALID_IDEMPOTENCY_KEY",
      expected:
        "Could not submit your registration. Reload the page and try again.",
    },
    {
      status: 422,
      code: "IDEMPOTENCY_KEY_REUSED",
      expected:
        "Could not submit your registration. Reload the page and try again.",
    },
  ])(
    "should describe $code with its own message",
    ({ status, code, expected }) => {
      const message = describeRegistrationError(new HttpError(status, code));

      expect(message).toEqual(expected);
    },
  );

  it.each([
    {
      status: 409,
      code: "SEATS_ON_HOLD",
      expected:
        "Registration was rejected. Refresh the information and try again.",
    },
    {
      status: 409,
      code: "toString",
      expected:
        "Registration was rejected. Refresh the information and try again.",
    },
    {
      status: 400,
      code: undefined,
      expected: "Check your name and email address.",
    },
  ])(
    "should fall back to a general message for $status with code $code",
    ({ status, code, expected }) => {
      const message = describeRegistrationError(new HttpError(status, code));

      expect(message).toEqual(expected);
    },
  );

  it.each([
    { cause: "server error", error: new HttpError(500) },
    { cause: "lost connection", error: new TypeError("Failed to fetch") },
  ])("should ask to retry after a $cause", ({ error }) => {
    const message = describeRegistrationError(error);

    expect(message).toEqual(
      "Could not get confirmation from the server. Select Register again — this won't create a second registration.",
    );
  });
});
