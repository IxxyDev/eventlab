<script lang="ts">
import { onMount } from "svelte";
import { m } from "#lib/paraglide/messages.js";
import { parseTheme, type Theme } from "#lib/shared/theme.ts";

interface Props {
  initialTheme: Theme;
}

let { initialTheme }: Props = $props();

let theme = $derived(initialTheme);
let ready = $state(false);

onMount(() => {
  ready = true;
});

function changeTheme(value: string) {
  theme = parseTheme(value);

  document.documentElement.dataset.theme = theme;

  // biome-ignore lint/suspicious/noDocumentCookie: Save the allowlisted value synchronously before a language link can reload the page.
  document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
</script>

<label class="flex flex-wrap items-center gap-2">
  {m.theme_label()}

  <select
    disabled={!ready}
    value={theme}
    onchange={(event) => changeTheme(event.currentTarget.value)}
  >
    <option value="system">{m.theme_system()}</option>
    <option value="light">{m.theme_light()}</option>
    <option value="dark">{m.theme_dark()}</option>
  </select>
</label>

<style>
select {
  padding-inline: var(--space-3);
  border: 1px solid var(--color-control-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}
</style>
