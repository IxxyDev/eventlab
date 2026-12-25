<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import { localizeHref } from "#lib/paraglide/runtime.js";
import Button from "#lib/shared/ui/Button.svelte";
import Heading from "#lib/shared/ui/Heading.svelte";
import Notice from "#lib/shared/ui/Notice.svelte";
import { refreshAll } from "$app/navigation";
import { resolve } from "$app/paths";
import { page } from "$app/state";

const isNotFound = $derived(page.status === 404);
const title = $derived(isNotFound ? m.page_not_found() : m.page_load_failed());

let retryStatus = $state<RetryStatus>("idle");

async function retryLoading() {
  retryStatus = "retrying";
  await refreshAll();
  // A successful load replaces this page, so still being here means it failed again.
  retryStatus = "failed";
}

type RetryStatus = "idle" | "retrying" | "failed";
</script>

<svelte:head>
  <title>{title} – EventLab</title>
</svelte:head>

<a href={localizeHref(resolve("/"))}>{m.catalog_link()}</a>

<Heading as="h1">{title}</Heading>

{#if isNotFound}
  <p>{m.page_not_found_hint()}</p>
{:else}
  {#if retryStatus === "failed"}
    <Notice variant="error" role="alert" --notice-margin="1em">
      {m.page_retry_failed()}
    </Notice>
  {/if}

  <Button
    disabled={retryStatus === "retrying"}
    onclick={retryLoading}
  >
    {retryStatus === "retrying" ? m.page_retrying() : m.page_retry()}
  </Button>
{/if}
