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

<p class="my-2">
  {m.event_local_time_label()}
  <time datetime={event.startsAt}
    >{formatEventSchedule(event, getLocale())}</time
  >
</p>
<p class="my-2" dir="auto">{event.venue}.</p>
