<script lang="ts">
import { onMount } from "svelte";
import { m } from "#lib/paraglide/messages.js";
import Button from "#lib/shared/ui/Button.svelte";
import type { RegistrationState } from "../registration-state.svelte.ts";
import RegistrationConfirmation from "./RegistrationConfirmation.svelte";
import RegistrationForm from "./RegistrationForm.svelte";

interface Props {
  registrationState: RegistrationState;
  event: { registrationOpen: boolean; availableSeats: number };
}

const { registrationState, event }: Props = $props();

onMount(() => {
  void registrationState.restore();
});
</script>

<p class="storage-note">
  {m.registration_storage_note()}
</p>

{#if registrationState.cancelNotice}
  <p class="notice" role="status">{registrationState.cancelNotice}</p>
{/if}

{#if registrationState.storageWarning}
  <p class="notice notice--warning" role="status">
    {registrationState.storageWarning}
  </p>
{/if}

{#if registrationState.restoreState.status === "loading"}
  <p class="notice" role="status">{m.registration_checking()}</p>
{:else if registrationState.restoreState.status === "error"}
  <p class="notice notice--error" role="alert">
    {registrationState.restoreState.message}
  </p>

  <Button variant="secondary" onclick={() => registrationState.restore()}>
    {m.registration_recheck()}
  </Button>
{:else if registrationState.registration}
  <RegistrationConfirmation
    registration={registrationState.registration}
    cancelling={registrationState.cancelling}
    cancelError={registrationState.cancelError}
    onCancel={() => registrationState.cancel()}
  />
{:else if !event.registrationOpen}
  <p class="notice" role="status">
    {m.registration_closed()}
  </p>
{:else if event.availableSeats === 0}
  <p class="notice" role="status">
    {m.registration_sold_out()}
  </p>
{:else}
  <RegistrationForm
    submitting={registrationState.submitting}
    registrationError={registrationState.registrationError}
    onRegister={(request) => registrationState.register(request)}
  />
{/if}

<style>
.storage-note {
  margin-block: var(--space-6);
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.notice {
  margin-block: var(--space-2);
}
</style>
