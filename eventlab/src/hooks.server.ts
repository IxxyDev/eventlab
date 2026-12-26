import type { Handle } from "@sveltejs/kit/hooks";
import { getTextDirection } from "./lib/paraglide/runtime.js";
import { paraglideMiddleware } from "./lib/paraglide/server.js";
import { parseTheme } from "./lib/shared/theme.ts";

export const handle: Handle = ({ event, resolve }) => {
  const theme = parseTheme(event.cookies.get("theme"));

  event.locals.theme = theme;

  return paraglideMiddleware(event.request, ({ request, locale }) =>
    resolve(
      { ...event, request },
      {
        transformPageChunk: ({ html }) =>
          html
            .replace("%lang%", locale)
            .replace("%dir%", getTextDirection(locale))
            .replace("%theme%", theme)
            .replace("%scheme%", theme === "system" ? "light dark" : theme),
      },
    ),
  );
};
