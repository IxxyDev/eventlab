<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";

interface Props extends HTMLButtonAttributes {
  variant?: "primary" | "secondary";
  children: Snippet;
}

let {
  variant = "primary",
  type = "button",
  children,
  class: className,
  ...attributes
}: Props = $props();
</script>

<button
  class={[
    "button",
    className,
    { "button--secondary": variant === "secondary" },
  ]}
  {type}
  {...attributes}
>
  {@render children()}
</button>

<style>
.button {
  max-inline-size: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: var(--color-primary);
  color: var(--color-on-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.button--secondary {
  border-color: var(--color-control-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (hover: hover) {
  .button:hover:not(:disabled) {
    background: var(--color-primary-hover);
  }

  .button--secondary:hover:not(:disabled) {
    background: var(--color-secondary-hover);
  }
}

.button:active:not(:disabled) {
  background: var(--color-primary-active);
}

.button--secondary:active:not(:disabled) {
  background: var(--color-secondary-active);
}
</style>
