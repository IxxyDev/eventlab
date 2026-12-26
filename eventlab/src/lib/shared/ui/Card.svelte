<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

interface Props extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success";
  children: Snippet;
}

let {
  variant = "default",
  children,
  class: className,
  ...attributes
}: Props = $props();
</script>

<div
  class={["card", className]}
  class:card--success={variant === "success"}
  {...attributes}
>
  {@render children()}
</div>

<style>
.card {
  margin-block-start: var(--card-margin-start, 0);
  padding: clamp(var(--space-4), 4vw, var(--space-6));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}

.card--success {
  border-color: var(--color-success-border);
  background: var(--color-success-background);
  color: var(--color-success);
}
</style>
