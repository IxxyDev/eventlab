import { m } from "#lib/paraglide/messages.js";
import { HttpError } from "#lib/shared/api/http.ts";

type RegistrationErrorCode =
  | "REQUIRED_FIELDS"
  | "INPUT_TOO_LONG"
  | "INVALID_EMAIL"
  | "INVALID_IDEMPOTENCY_KEY"
  | "EMAIL_ALREADY_REGISTERED"
  | "EVENT_FULL"
  | "REGISTRATION_CLOSED"
  | "IDEMPOTENCY_KEY_REUSED";

const registrationErrorMessages: Record<RegistrationErrorCode, () => string> = {
  REQUIRED_FIELDS: m.registration_required_fields,
  INPUT_TOO_LONG: m.registration_input_too_long,
  INVALID_EMAIL: m.registration_invalid_email,
  INVALID_IDEMPOTENCY_KEY: m.registration_submit_after_reload,
  EMAIL_ALREADY_REGISTERED: m.registration_email_already_registered,
  EVENT_FULL: m.registration_event_full,
  REGISTRATION_CLOSED: m.registration_closed,
  IDEMPOTENCY_KEY_REUSED: m.registration_submit_after_reload,
};

export function isRegistrationRejection(error: unknown): error is HttpError {
  return (
    error instanceof HttpError &&
    (error.status === 400 || error.status === 409 || error.status === 422)
  );
}

function isRegistrationErrorCode(code: string): code is RegistrationErrorCode {
  return Object.hasOwn(registrationErrorMessages, code);
}

export function describeRegistrationError(error: unknown): string {
  if (!isRegistrationRejection(error)) {
    return m.registration_submit_outcome_unknown();
  }

  if (error.code !== undefined && isRegistrationErrorCode(error.code)) {
    return registrationErrorMessages[error.code]();
  }

  return error.status === 409
    ? m.registration_rejected()
    : m.registration_check_fields();
}
