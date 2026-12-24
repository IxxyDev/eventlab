<script lang="ts">
import { untrack } from "svelte";
import EventTimeAndPlace from "#lib/features/event/components/EventTimeAndPlace.svelte";
import { getEvent } from "#lib/features/event/event-api.ts";
import { EventState } from "#lib/features/event/event-state.svelte.ts";
import RegistrationSection from "#lib/features/registration/components/RegistrationSection.svelte";
import * as registrationAccess from "#lib/features/registration/registration-access.ts";
import * as registrationApi from "#lib/features/registration/registration-api.ts";
import { RegistrationState } from "#lib/features/registration/registration-state.svelte.ts";
import { m } from "#lib/paraglide/messages.js";
import { localizeHref } from "#lib/paraglide/runtime.js";
import Button from "#lib/shared/ui/Button.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
import { asset, resolve } from "$app/paths";
import type { PageProps } from "./$types";

const { data }: PageProps = $props();
const shareImageUrl = $derived(
  new URL(asset("event-share.png"), data.canonicalUrl).href,
);

// The state belongs to one event, so it keeps the event the page was opened with.
const openedEvent = untrack(() => data.event);
const eventState = new EventState(openedEvent, () =>
  getEvent(fetch, openedEvent.id),
);
const event = $derived(eventState.details);
const registrationState = new RegistrationState(openedEvent.id, {
  api: registrationApi,
  accessStore: registrationAccess,
  event: eventState,
});
</script>

<svelte:head>
  <title>{event.title} – EventLab</title>
  <meta name="description" content={event.description}>
  <meta property="og:title" content={event.title}>
  <meta property="og:description" content={event.description}>
  <meta property="og:type" content="website">
  <meta property="og:url" content={data.canonicalUrl}>
  <meta property="og:image" content={shareImageUrl}>
  <meta property="og:image:alt" content={m.event_logo_alt()}>
</svelte:head>

<a href={localizeHref(resolve("/"))}>{m.catalog_link()}</a>

<h1 class="title" dir="auto">{event.title}</h1>

<p class="organizer">
  {m.organizer_label()} <bdi>{event.organizationName}</bdi>
</p>

<p class="description" dir="auto">{event.description}</p>

<section class="details card" aria-label={m.event_details_label()}>
  <div>
    <h2 class="heading">{m.event_time_and_place()}</h2>
    <EventTimeAndPlace {event} />
  </div>

  <div>
    <h2 class="heading">{m.event_participation()}</h2>
    <p class="seats">{m.event_capacity_label()} {event.capacity}</p>
    <p class="seats" aria-live="polite">
      {m.event_available_seats({ count: event.availableSeats })}
    </p>
  </div>
</section>

{#if eventState.refreshing}
  <Notice role="status">
    {m.event_refreshing_seats()}
  </Notice>
{:else if eventState.refreshFailed}
  <Notice variant="warning" role="alert">
    {m.event_refresh_seats_failed()}
  </Notice>

  <Button variant="secondary" onclick={() => eventState.refresh()}>
    {m.event_refresh_seats()}
  </Button>
{/if}

<RegistrationSection {registrationState} {event} />

<style>
.title {
  margin-block: var(--space-4) var(--space-6);
  font-size: clamp(2rem, 6vw, 3.5rem);
  line-height: 1.1;
}

.description {
  max-width: 65ch;
  margin-block: var(--space-2);
  font-size: 1.125rem;
}

.details {
  display: grid;
  gap: var(--space-6);
  margin-top: var(--space-8);
}

.heading {
  margin-block: 0 var(--space-2);
  font-size: 1.125rem;
}

.organizer,
.seats {
  margin-block: var(--space-2);
}

@media (min-width: 40rem) {
  .details {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  }
}
</style>
