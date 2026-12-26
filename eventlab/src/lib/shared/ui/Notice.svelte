<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  variant?: "info" | "warning" | "error";
  role?: "status" | "alert";
  id?: string;
  children: Snippet;
}

let { variant = "info", role, id, children }: Props = $props();
</script>

<p
  class={[
    "notice",
    {
      "notice--warning": variant === "warning",
      "notice--error": variant === "error",
    },
  ]}
  {role}
  {id}
>
  {@render children()}
</p>

<style>
.notice {
  margin-block: var(--notice-margin, var(--space-2));
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text-muted);
}

.notice--error {
  border-color: var(--color-error-border);
  background: var(--color-error-background);
  color: var(--color-error);
}

.notice--warning {
  border-color: var(--color-warning-border);
  background: var(--color-warning-background);
  color: var(--color-warning);
}
</style>
