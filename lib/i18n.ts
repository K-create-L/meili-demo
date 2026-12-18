// 三种语言的基础设定：地址前缀、<html lang>、语言名、站点根地址和链接拼接。
export const locales = ["zh", "en", "ms"] as const;
export type Locale = (typeof locales)[number];

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** <html lang> 和 hreflang 用的语言代码。 */
export const htmlLang: Record<Locale, string> = { zh: "zh-CN", en: "en", ms: "ms" };
/** 语言切换里显示的名字：每种语言用它自己的写法。 */
export const localeName: Record<Locale, string> = { zh: "中文", en: "English", ms: "Bahasa Melayu" };
export const localeShort: Record<Locale, string> = { zh: "中", en: "EN", ms: "BM" };
/** Intl 日期格式用的地区。 */
export const intlLocale: Record<Locale, string> = { zh: "zh-CN", en: "en-GB", ms: "ms-MY" };

/** GitHub Pages 挂在 /meili-demo 下；本地为空。 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** 分享卡片、hreflang、站点地图要用完整地址。 */
export const siteOrigin = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://k-create-l.github.io";
export const siteUrl = `${siteOrigin}${basePath}`;

/** 站内地址：p 是语言后面的部分，以 / 开头（首页传 "/"），结果总以 / 结尾（可带 #锚点）。 */
export function href(lang: Locale, p = "/") {
  const [path, hash] = p.split("#");
  const clean = path === "/" || path === "" ? "/" : `${path.replace(/\/$/, "")}/`;
  return `/${lang}${clean}${hash ? `#${hash}` : ""}`;
}

/** 把模板里的 {n}、{name} 换成值。 */
export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
