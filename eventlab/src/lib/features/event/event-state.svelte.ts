import type { EventDetails } from "./types.ts";

export class EventState {
  details: EventDetails;
  refreshing = $state(false);
  refreshFailed = $state(false);

  readonly #fetchEvent: FetchEventFn;

  constructor(details: EventDetails, fetchEvent: FetchEventFn) {
    this.details = $state(details);
    this.#fetchEvent = fetchEvent;
  }

  async refresh(): Promise<void> {
    if (this.refreshing) {
      return;
    }
    this.refreshing = true;
    this.refreshFailed = false;

    try {
      this.details = await this.#fetchEvent();
    } catch (error) {
      console.error("Не удалось обновить мероприятие", error);
      this.refreshFailed = true;
    } finally {
      this.refreshing = false;
    }
  }

  markRegistrationClosed(): void {
    this.details = { ...this.details, registrationOpen: false };
  }

  markSoldOut(): void {
    this.details = { ...this.details, availableSeats: 0 };
  }
}

type FetchEventFn = () => Promise<EventDetails>;
