import { expect, test } from "@playwright/test";

test("should advertise the sitemap in robots.txt", async ({
  request,
  baseURL,
}) => {
  const sitemapUrl = new URL("/sitemap.xml", baseURL).href;

  const response = await request.get("/robots.txt");

  expect(response.status()).toEqual(200);
  expect(await response.text()).toEqual(
    `User-agent: *\nDisallow:\nSitemap: ${sitemapUrl}\n`,
  );
});

test("should list the catalog and event pages in every language", async ({
  request,
  page,
  baseURL,
}) => {
  const expectedUrls = ["/", "/ru", "/zh", "/ar", "/he"]
    .flatMap((catalogPath) => [
      catalogPath,
      `${catalogPath === "/" ? "" : catalogPath}/events/sound-workshop`,
      `${catalogPath === "/" ? "" : catalogPath}/events/stage-lighting`,
    ])
    .map((path) => new URL(path, baseURL).href)
    .sort();

  const response = await request.get("/sitemap.xml");
  const xml = await response.text();
  const sitemap = await page.evaluate((source) => {
    const sitemapDocument = new DOMParser().parseFromString(
      source,
      "application/xml",
    );

    return {
      namespace: sitemapDocument.documentElement.namespaceURI,
      errors: sitemapDocument.getElementsByTagName("parsererror").length,
      urls: Array.from(
        sitemapDocument.querySelectorAll("urlset > url > loc"),
        (element) => element.textContent,
      ).sort(),
    };
  }, xml);

  expect(response.status()).toEqual(200);
  expect(sitemap).toEqual({
    namespace: "http://www.sitemaps.org/schemas/sitemap/0.9",
    errors: 0,
    urls: expectedUrls,
  });
});

test("should advertise all language versions of the same event in the page head", async ({
  request,
  page,
  baseURL,
}) => {
  const path = "/events/sound-workshop";

  const response = await request.get(`/ru${path}?from=catalog`);
  const html = await response.text();
  const links = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    return Object.fromEntries(
      Array.from(
        doc.head.querySelectorAll('link[rel="alternate"][hreflang]'),
        (link) => [link.getAttribute("hreflang"), link.getAttribute("href")],
      ),
    );
  }, html);

  expect(response.status()).toEqual(200);
  expect(links).toEqual({
    en: new URL(path, baseURL).href,
    ru: new URL(`/ru${path}`, baseURL).href,
    zh: new URL(`/zh${path}`, baseURL).href,
    ar: new URL(`/ar${path}`, baseURL).href,
    he: new URL(`/he${path}`, baseURL).href,
  });
});
