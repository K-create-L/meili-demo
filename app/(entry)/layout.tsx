import type { Metadata } from "next";
import "../globals.css";
import { htmlLang, locales, siteUrl, href } from "@/lib/i18n";

// 根地址 / 只做一件事：按访客记住的语言或浏览器语言，跳到 /zh/、/en/ 或 /ms/。不开 JS 时显示三个链接。
const languages: Record<string, string> = {};
for (const l of locales) languages[htmlLang[l]] = `${siteUrl}${href(l)}`;
languages["x-default"] = `${siteUrl}${href("en")}`;

export const metadata: Metadata = {
  title: "MEILI Resort Hotel Semporna",
  description: "MEILI 度假酒店 · Water villas in Semporna, Sabah · Vila air di Semporna, Sabah",
  alternates: { canonical: `${siteUrl}/`, languages },
  robots: { index: false, follow: true },
};

export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
