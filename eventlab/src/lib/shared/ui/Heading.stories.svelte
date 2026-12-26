<script module lang="ts">
import { defineMeta } from "@storybook/sveltekit";
import Heading from "./Heading.svelte";

const { Story } = defineMeta({
  title: "Components/Heading",
  component: Heading,
});
</script>

<Story name="Extra Large" args={{ as: "h1", size: "xl" }}>
  Sound engineering workshop
</Story>

<Story name="Large" args={{ as: "h2", size: "lg" }}>
  Registration
</Story>

<Story name="Medium" args={{ as: "h2", size: "md" }}>
  Participation details
</Story>

<Story name="Small" args={{ as: "h2", size: "sm" }}>
  Date and time
</Story>
