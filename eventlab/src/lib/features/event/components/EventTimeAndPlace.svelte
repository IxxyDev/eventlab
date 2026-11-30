<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import { getLocale } from "#lib/paraglide/runtime.js";
import { formatEventSchedule } from "../event-schedule.ts";
import type { EventDetails } from "../types.ts";

interface Props {
  event: Pick<EventDetails, "startsAt" | "endsAt" | "timeZone" | "venue">;
}

const { event }: Props = $props();
</script>

<p class="time">
  {m.event_local_time_label()}
  <time datetime={event.startsAt}
    >{formatEventSchedule(event, getLocale())}</time
  >
</p>
<p class="venue" dir="auto">{event.venue}.</p>

<style>
.time,
.venue {
  margin-block: var(--space-2);
}
</style>
