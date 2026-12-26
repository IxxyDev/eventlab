<script lang="ts">
import { onMount } from "svelte";
import { m } from "#lib/paraglide/messages.js";
import Button from "#lib/shared/ui/Button.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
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

let wasRegistered: boolean | undefined;

$effect(() => {
  if (registrationState.restoreState.status !== "ready") {
    wasRegistered = undefined;
    return;
  }

  const isRegistered = registrationState.registration !== null;

  if (
    !isRegistered &&
    (!event.registrationOpen || event.availableSeats === 0)
  ) {
    return;
  }

  const registrationChanged =
    wasRegistered !== undefined && wasRegistered !== isRegistered;

  wasRegistered = isRegistered;

  if (!registrationChanged) {
    return;
  }

  if (
    document.activeElement !== document.body &&
    document.activeElement !== document.documentElement
  ) {
    return;
  }

  const headingId = isRegistered
    ? "registration-confirmation-heading"
    : "registration-heading";

  document.getElementById(headingId)?.focus();
});
</script>

<p class="storage-note">
  {m.registration_storage_note()}
</p>

{#if registrationState.cancelNotice}
  <Notice role="status">
    {registrationState.cancelNotice}
  </Notice>
{/if}

{#if registrationState.storageWarning}
  <Notice variant="warning" role="status">
    {registrationState.storageWarning}
  </Notice>
{/if}

{#if registrationState.restoreState.status === "loading"}
  <Notice role="status">
    {m.registration_checking()}
  </Notice>
{:else if registrationState.restoreState.status === "error"}
  <Notice variant="error" role="alert">
    {registrationState.restoreState.message}
  </Notice>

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
  <Notice role="status">
    {m.registration_closed()}
  </Notice>
{:else if event.availableSeats === 0}
  <Notice role="status">
    {m.registration_sold_out()}
  </Notice>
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
</style>
