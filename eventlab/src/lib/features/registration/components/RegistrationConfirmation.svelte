<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import Button from "#lib/shared/ui/Button.svelte";
import Card from "#lib/shared/ui/Card.svelte";
import Heading from "#lib/shared/ui/Heading.svelte";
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

<Card
  variant="success"
  role="status"
  aria-busy={cancelling}
  --card-margin-start="var(--space-8)"
>
  <Heading
    as="h2"
    size="lg"
    id="registration-confirmation-heading"
    tabindex={-1}
    --heading-margin-end="var(--space-4)"
  >
    {m.registration_confirmed_heading()}
  </Heading>
  <p>{m.registration_confirmed_name_label()} <bdi>{registration.name}</bdi></p>
  <p>
    {m.registration_email_label()}: <bdi dir="ltr">{registration.email}</bdi>
  </p>
  <p>
    {m.registration_confirmation_id_label()}
    <bdi dir="ltr">{registration.id}</bdi>
  </p>
</Card>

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
p {
  margin-block: var(--space-2);
}

.actions {
  padding-block-start: var(--space-4);
}
</style>
