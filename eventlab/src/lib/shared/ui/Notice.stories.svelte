<script module lang="ts">
import { defineMeta } from "@storybook/sveltekit";
import Notice from "./Notice.svelte";

const { Story } = defineMeta({
  title: "Components/Notice",
  component: Notice,
});
</script>

<Story name="Info">
  Registration is closed.
</Story>

<Story name="Warning" args={{ variant: "warning" }}>
  Seat availability may be outdated.
</Story>

<Story name="Error" args={{ variant: "error", role: "alert" }}>
  Could not complete your registration. Please try again.
</Story>