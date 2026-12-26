import type { Preview } from "@storybook/sveltekit";
import { parseTheme } from "../src/lib/shared/theme.ts";
import "../src/lib/styles/global.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color scheme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "system", title: "System" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    theme: "system",
  },

  decorators: [
    (Story, context) => {
      document.documentElement.dataset.theme = parseTheme(
        context.globals.theme,
      );

      return Story();
    },
  ],
};

export default preview;