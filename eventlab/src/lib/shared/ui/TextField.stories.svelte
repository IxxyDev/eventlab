<script module lang="ts">
import { defineMeta } from "@storybook/sveltekit";
import TextField from "./TextField.svelte";

const { Story } = defineMeta({
  title: "Components/TextField",
  component: TextField,
});
</script>

<Story
  name="Empty"
  args={{
    label: "Name",
    value: "",
  }}
/>

<Story
  name="Email"
  args={{
    label: "Email",
    type: "email",
    value: "anna@example.com",
  }}
/>

<Story
  name="Disabled"
  args={{
    label: "Email",
    type: "email",
    value: "anna@example.com",
    disabled: true,
  }}
/>
