<script lang="ts">
import favicon from "#lib/assets/favicon.svg";
import "#lib/styles/global.css";
import { getLocale, locales, localizeHref } from "#lib/paraglide/runtime.js";
import ThemePicker from "#lib/shared/ui/ThemePicker.svelte";
import { page } from "$app/state";
import type { LayoutProps } from "./$types";

let { children, data }: LayoutProps = $props();
const languageNames = {
  ru: "Русский",
  en: "English",
  zh: "简体中文",
  ar: "العربية",
  he: "עברית",
};
const currentPath = $derived(page.url.pathname + page.url.search);
</script>

<svelte:head>
  <link rel="icon" href={favicon}>
  {#if page.status === 200}
    {#each locales as locale (locale)}
      <link
        rel="alternate"
        hreflang={locale}
        href={new URL(
          localizeHref(page.url.pathname, { locale }),
          page.url.origin,
        ).href}
      >
    {/each}
  {/if}
</svelte:head>

<main class="root">
  <nav class="flex flex-wrap gap-4 mbe-4">
    {#each locales as locale (locale)}
      {#if locale === getLocale()}
        <span lang={locale} dir="auto" aria-current="true">
          {languageNames[locale]}
        </span>
      {:else}
        <a
          href={localizeHref(currentPath, { locale })}
          lang={locale}
          hreflang={locale}
          dir="auto"
          data-sveltekit-reload
        >
          {languageNames[locale]}
        </a>
      {/if}
    {/each}
  </nav>
  <div class="mbe-4">
    <ThemePicker initialTheme={data.theme} />
  </div>
  {@render children()}
</main>

<style>
.root {
  max-width: 50rem;
  margin-inline: auto;
  padding: clamp(var(--space-8), 5vw, var(--space-12)) var(--space-4);
}
</style>
