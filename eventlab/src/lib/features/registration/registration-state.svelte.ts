import { m } from "#lib/paraglide/messages.js";
import { HttpError } from "#lib/shared/api/http.ts";
import type { RegistrationAccess } from "./registration-access.ts";
import {
  type RegistrationAttempt,
  reuseOrStartAttempt,
} from "./registration-attempt.ts";
import {
  describeRegistrationError,
  isRegistrationRejection,
} from "./registration-errors.ts";
import type {
  Registration,
  RegistrationCreatedResponse,
  RegistrationRequest,
} from "./types.ts";

export type RegistrationApi = {
  createRegistration(
    eventId: string,
    request: RegistrationRequest,
    idempotencyKey: string,
  ): Promise<RegistrationCreatedResponse>;
  getRegistration(id: string, accessToken: string): Promise<Registration>;
  cancelRegistration(id: string, accessToken: string): Promise<void>;
};

export type RegistrationAccessStore = {
  readRegistrationAccess(eventId: string): RegistrationAccess | null;
  saveRegistrationAccess(eventId: string, access: RegistrationAccess): void;
  clearRegistrationAccess(eventId: string): void;
};

export type DisplayedEvent = {
  refresh(): Promise<void>;
  markRegistrationClosed(): void;
  markSoldOut(): void;
};

type RestoreState =
  | { status: "loading" }
  | { status: "ready" }
  | { status: "error"; message: string };

export class RegistrationState {
  registration = $state<Registration | null>(null);
  submitting = $state(false);
  registrationError = $state("");
  cancelling = $state(false);
  cancelError = $state("");
  cancelNotice = $state("");
  restoreState = $state<RestoreState>({ status: "loading" });
  storageWarning = $state("");

  #access: RegistrationAccess | null = null;
  #pendingAttempt: RegistrationAttempt | null = null;

  readonly #eventId: string;
  readonly #api: RegistrationApi;
  readonly #accessStore: RegistrationAccessStore;
  readonly #event: DisplayedEvent;

  constructor(
    eventId: string,
    dependencies: {
      api: RegistrationApi;
      accessStore: RegistrationAccessStore;
      event: DisplayedEvent;
    },
  ) {
    this.#eventId = eventId;
    this.#api = dependencies.api;
    this.#accessStore = dependencies.accessStore;
    this.#event = dependencies.event;
  }

  async register(request: RegistrationRequest): Promise<void> {
    if (this.submitting || this.registration) {
      return;
    }

    const name = request.name.trim();
    const email = request.email.trim();

    if (!name || !email) {
      this.registrationError = m.registration_required_fields();
      return;
    }

    const attempt = reuseOrStartAttempt(this.#pendingAttempt, { name, email });
    this.#pendingAttempt = attempt;

    this.submitting = true;
    this.registrationError = "";
    this.cancelNotice = "";

    try {
      const result = await this.#api.createRegistration(
        this.#eventId,
        attempt.request,
        attempt.idempotencyKey,
      );
      const access: RegistrationAccess = {
        id: result.registration.id,
        accessToken: result.accessToken,
      };

      this.registration = result.registration;
      this.#access = access;
      this.#pendingAttempt = null;
      this.storageWarning = "";

      try {
        this.#accessStore.saveRegistrationAccess(this.#eventId, access);
      } catch {
        this.storageWarning = m.registration_access_not_saved();
      }

      await this.#event.refresh();
    } catch (error) {
      this.registrationError = describeRegistrationError(error);

      if (!isRegistrationRejection(error)) {
        console.error("Ошибка регистрации:", error);
        return;
      }

      if (error.status === 409) {
        if (error.code === "REGISTRATION_CLOSED") {
          this.#event.markRegistrationClosed();
        } else if (error.code === "EVENT_FULL") {
          this.#event.markSoldOut();
        }

        await this.#event.refresh();
      }
    } finally {
      this.submitting = false;
    }
  }

  async cancel(): Promise<void> {
    if (!this.#access || this.cancelling) {
      return;
    }

    const access = this.#access;
    this.cancelling = true;
    this.cancelError = "";
    let notice = m.registration_canceled();

    try {
      await this.#api.cancelRegistration(access.id, access.accessToken);
    } catch (error) {
      if (!(error instanceof HttpError && error.status === 404)) {
        console.error("Ошибка отмены регистрации", error);
        this.cancelError = m.registration_cancel_outcome_unknown();
        return;
      }
      notice = m.registration_already_unavailable();
    } finally {
      this.cancelling = false;
    }

    this.registration = null;
    this.#access = null;
    this.storageWarning = "";
    this.cancelNotice = notice;

    try {
      this.#accessStore.clearRegistrationAccess(this.#eventId);
    } catch {
      this.storageWarning = m.registration_access_not_removed();
    }

    await this.#event.refresh();
  }

  async restore(): Promise<void> {
    this.restoreState = { status: "loading" };

    try {
      const access = this.#readSavedAccess();

      if (access === null) {
        this.restoreState = { status: "ready" };
        return;
      }

      try {
        this.registration = await this.#api.getRegistration(
          access.id,
          access.accessToken,
        );
        this.#access = access;
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          this.#accessStore.clearRegistrationAccess(this.#eventId);
          this.registration = null;
          this.#access = null;
          this.storageWarning = m.registration_saved_unavailable();
          this.restoreState = { status: "ready" };
          return;
        }

        throw error;
      }

      this.restoreState = { status: "ready" };
    } catch {
      this.restoreState = {
        status: "error",
        message: m.registration_restore_failed(),
      };
    }
  }

  #readSavedAccess(): RegistrationAccess | null {
    try {
      return this.#accessStore.readRegistrationAccess(this.#eventId);
    } catch {
      this.storageWarning = m.registration_saved_unreadable();
      this.#clearUnreadableAccess();

      return null;
    }
  }

  #clearUnreadableAccess(): void {
    try {
      this.#accessStore.clearRegistrationAccess(this.#eventId);
    } catch {
      // Blocked storage forbids clearing too; the warning is already set.
    }
  }
}
