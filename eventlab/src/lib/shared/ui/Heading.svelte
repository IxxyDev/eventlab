<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

interface Props extends HTMLAttributes<HTMLHeadingElement> {
  as: "h1" | "h2";
  size?: "sm" | "md" | "lg" | "xl";
  children: Snippet;
}

let {
  as,
  size,
  children,
  ...attributes
}: Props = $props();
</script>

<svelte:element this={as} data-size={size} {...attributes}>
  {@render children()}
</svelte:element>

<style>
[data-size="sm"],
[data-size="md"] {
  margin-block: 0 var(--space-2);
}

[data-size="sm"] {
  font-size: var(--font-size-heading-sm);
}

[data-size="md"] {
  font-size: var(--font-size-heading-md);
}

[data-size="lg"] {
  margin-block: 0 var(--heading-margin-end, 0);
  font-size: var(--font-size-heading-lg);
  line-height: var(--line-height-heading-lg);
}

[data-size="xl"] {
  margin-block: var(--space-4) var(--space-6);
  font-size: var(--font-size-heading-xl);
  line-height: var(--line-height-heading-xl);
}
</style>
