import { getEvents } from "#lib/features/event/event-api.ts";
import { locales, localizeUrl } from "#lib/paraglide/runtime.js";
import { resolve } from "$app/paths";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ fetch, url }) => {
  const events = await getEvents(fetch);
  const paths = [
    resolve("/"),
    ...events.map(({ id }) => resolve("/events/[id]", { id })),
  ];
  const entries = paths
    .flatMap((path) =>
      locales.map((locale) => {
        const localized = localizeUrl(new URL(path, url), { locale });
        if (localized.pathname !== "/") {
          localized.pathname = localized.pathname.replace(/\/$/, "");
        }
        return `<url><loc>${escapeXml(localized.href)}</loc></url>`;
      }),
    )
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};

function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
