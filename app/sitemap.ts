import type { MetadataRoute } from "next";
import { experienceSlugs, legalKeys, packageSlugs, pageKeys, roomSlugs } from "@/lib/data";
import { href, htmlLang, locales, siteUrl } from "@/lib/i18n";

export const dynamic = "force-static";

/** 三种语言的全部页面；每条都带另外两种语言的对应地址（hreflang）。 */
export default function sitemap(): MetadataRoute.Sitemap {
  const rests = [
    "/",
    ...pageKeys.map((k) => `/${k}`),
    ...roomSlugs.map((s) => `/rooms/${s}`),
    ...packageSlugs.map((s) => `/packages/${s}`),
    ...experienceSlugs.map((s) => `/experiences/${s}`),
    ...legalKeys.map((k) => `/${k}`),
  ];
  return rests.flatMap((rest) =>
    locales.map((lang) => ({
      url: `${siteUrl}${href(lang, rest)}`,
      lastModified: "2026-12-18",
      alternates: { languages: Object.fromEntries(locales.map((l) => [htmlLang[l], `${siteUrl}${href(l, rest)}`])) },
    })),
  );
}
