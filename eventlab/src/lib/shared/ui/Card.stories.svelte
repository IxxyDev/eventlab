<script module lang="ts">
import { defineMeta } from "@storybook/sveltekit";
import Card from "./Card.svelte";

const { Story } = defineMeta({
  title: "Components/Card",
  component: Card,
});
</script>

<Story name="Default">
  <h2>Sound engineering workshop</h2>
  <p>Learn how live sound systems work.</p>
</Story>

<Story name="Success" args={{ variant: "success" }}>
  <h2>Registration confirmed</h2>
  <p>Your seat has been reserved.</p>
</Story>
