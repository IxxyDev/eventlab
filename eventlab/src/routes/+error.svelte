<script lang="ts">
import { m } from "#lib/paraglide/messages.js";
import { localizeHref } from "#lib/paraglide/runtime.js";
import Button from "#lib/shared/ui/Button.svelte";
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

<h1>{title}</h1>

{#if isNotFound}
  <p>{m.page_not_found_hint()}</p>
{:else}
  {#if retryStatus === "failed"}
    <p class="notice notice--error" role="alert">
      {m.page_retry_failed()}
    </p>
  {/if}

  <Button
    disabled={retryStatus === "retrying"}
    onclick={retryLoading}
  >
    {retryStatus === "retrying" ? m.page_retrying() : m.page_retry()}
  </Button>
{/if}
