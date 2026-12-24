<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import Button from "#lib/shared/ui/Button.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
import type { Registration } from "../types.ts";

type Props = {
  registration: Registration;
  cancelling: boolean;
  cancelError: string;
  onCancel: () => Promise<void>;
};

let { registration, cancelling, cancelError, onCancel }: Props = $props();
</script>

<div class="confirmation card" aria-busy={cancelling} role="status">
  <h2>{m.registration_confirmed_heading()}</h2>
  <p>{m.registration_confirmed_name_label()} <bdi>{registration.name}</bdi></p>
  <p>
    {m.registration_email_label()}: <bdi dir="ltr">{registration.email}</bdi>
  </p>
  <p>
    {m.registration_confirmation_id_label()}
    <bdi dir="ltr">{registration.id}</bdi>
  </p>
</div>

{#if cancelError}
  <Notice variant="error" role="alert">
    {cancelError}
  </Notice>
{/if}

<div class="actions">
  <Button
    variant="secondary"
    disabled={cancelling}
    onclick={onCancel}
  >
    {cancelling ? m.registration_cancelling() : m.registration_cancel()}
  </Button>
</div>

<style>
.confirmation {
  margin-top: var(--space-8);
  border-color: var(--color-success-border);
  background: var(--color-success-background);
  color: var(--color-success);
}

h2 {
  margin: 0 0 var(--space-4);
  font-size: var(--font-size-heading-lg);
  line-height: var(--line-height-heading-lg);
}

p {
  margin-block: var(--space-2);
}

.actions {
  padding-block-start: var(--space-4);
}
</style>
