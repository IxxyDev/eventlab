<script lang="ts">
import EventTimeAndPlace from "#lib/features/event/components/EventTimeAndPlace.svelte";
import { m } from "#lib/paraglide/messages.js";
import { localizeHref } from "#lib/paraglide/runtime.js";
import Card from "#lib/shared/ui/Card.svelte";
import Heading from "#lib/shared/ui/Heading.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
import { resolve } from "$app/paths";
import type { PageProps } from "./$types";

const { data }: PageProps = $props();
</script>

<svelte:head>
  <title>{m.catalog_heading()} – EventLab</title>
  <meta name="description" content={m.catalog_description()}>
</svelte:head>

<Heading as="h1">{m.catalog_heading()}</Heading>

{#if data.events.length === 0}
  <Notice --notice-margin="1em">
    {m.catalog_empty()}
  </Notice>
{:else}
  <ul class="list">
    {#each data.events as event (event.id)}
      <li>
        <Card>
          <Heading as="h2" size="md">
            <a href={localizeHref(resolve("/events/[id]", { id: event.id }))}>
              <bdi>{event.title}</bdi>
            </a>
          </Heading>
          <p class="organizer">
            {m.organizer_label()} <bdi>{event.organizationName}</bdi>
          </p>
          <EventTimeAndPlace {event} />
        </Card>
      </li>
    {/each}
  </ul>
{/if}

<style>
.list {
  display: grid;
  gap: var(--space-4);
  padding: 0;
  list-style: none;
}

.organizer {
  margin-block: var(--space-2);
}
</style>
