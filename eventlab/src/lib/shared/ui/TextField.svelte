<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";

interface Props extends HTMLInputAttributes {
  label: string;
  type?: "text" | "email";
  value: string;
}

let {
  label,
  type = "text",
  value = $bindable(),
  ...attributes
}: Props = $props();
</script>

<label>
  {label}
  <input {type} bind:value {...attributes}>
</label>

<style>
label {
  display: grid;
  gap: var(--space-2);
  font-weight: 600;
}

input {
  min-width: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-control-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-weight: 400;
}

input:disabled {
  background: var(--color-background);
  cursor: not-allowed;
}
</style>
