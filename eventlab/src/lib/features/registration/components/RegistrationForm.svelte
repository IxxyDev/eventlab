<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import Button from "#lib/shared/ui/Button.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
import TextField from "#lib/shared/ui/TextField.svelte";
import type { RegistrationRequest } from "../types.ts";

type Props = {
  submitting: boolean;
  registrationError: string;
  onRegister: (request: RegistrationRequest) => Promise<void>;
};

let { submitting, registrationError, onRegister }: Props = $props();

let name = $state("");
let email = $state("");

async function handleSubmit(e: SubmitEvent) {
  e.preventDefault();

  if (submitting) {
    return;
  }

  await onRegister({ name, email });
}
</script>

<form
  class="card"
  onsubmit={handleSubmit}
  aria-busy={submitting}
  aria-labelledby="registration-heading"
  aria-describedby={registrationError ? "registration-error" : undefined}
>
  <h2 id="registration-heading">{m.registration_heading()}</h2>

  <TextField
    label={m.registration_name_label()}
    name="name"
    autocomplete="name"
    dir="auto"
    bind:value={name}
    required
    pattern=".*\S.*"
    title={m.registration_name_hint()}
    disabled={submitting}
    maxlength={100}
  />

  <TextField
    label={m.registration_email_label()}
    type="email"
    name="email"
    autocomplete="email"
    dir="ltr"
    bind:value={email}
    required
    disabled={submitting}
    maxlength={254}
  />

  {#if registrationError}
    <Notice
      variant="error"
      role="alert"
      id="registration-error"
      --notice-margin="0"
    >
      {registrationError}
    </Notice>
  {/if}

  <Button type="submit" disabled={submitting}>
    {submitting ? m.registration_submitting() : m.registration_submit()}
  </Button>
</form>

<style>
form {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-8);
}

h2 {
  margin: 0;
  font-size: var(--font-size-heading-lg);
  line-height: var(--line-height-heading-lg);
}
</style>
