// 每页的标题、描述、规范地址、三语互链（hreflang）和分享卡片。
import type { Metadata } from "next";
import { getDict } from "./dict";
import { href, htmlLang, locales, siteUrl, type Locale } from "./i18n";

type MetaKey = keyof ReturnType<typeof getDict>["meta"];

export function pageMeta(lang: Locale, rest: string, title: string, description: string): Metadata {
  const t = getDict(lang);
  const languages: Record<string, string> = {};
  for (const l of locales) languages[htmlLang[l]] = `${siteUrl}${href(l, rest)}`;
  languages["x-default"] = `${siteUrl}${href("en", rest)}`;
  const isHome = rest === "/";
  const full = isHome ? title : `${title}｜${t.meta.siteName}`.replace("｜", lang === "zh" ? "｜" : " | ");
  return {
    title: full,
    description,
    alternates: { canonical: `${siteUrl}${href(lang, rest)}`, languages },
    openGraph: {
      type: "website",
      siteName: t.meta.siteName,
      title: full,
      description,
      url: `${siteUrl}${href(lang, rest)}`,
      locale: htmlLang[lang].replace("-", "_"),
      images: [{ url: `${siteUrl}/og.jpg`, width: 1200, height: 630, alt: t.img.hero }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [`${siteUrl}/og.jpg`] },
  };
}

/** 固定页面（不带编号的）：标题和描述直接取 dict.meta 里同名的一条。 */
export function metaFor(lang: Locale, key: MetaKey, rest: string): Metadata {
  const m = getDict(lang).meta[key];
  if (typeof m === "string") return pageMeta(lang, rest, m, "");
  return pageMeta(lang, rest, m.title, m.desc);
}
