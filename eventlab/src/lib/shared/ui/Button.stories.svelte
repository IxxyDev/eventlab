<script module lang="ts">
import { defineMeta } from "@storybook/sveltekit";
import Button from "./Button.svelte";

const { Story } = defineMeta({
  title: "Components/Button",
  component: Button,
});
</script>

<Story name="Primary">
  Register
</Story>

<Story name="Secondary" args={{ variant: "secondary" }}>
  Cancel
</Story>

<Story name="Disabled" args={{ disabled: true }}>
  Registering...
</Story>