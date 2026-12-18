import type { Metadata } from "next";
import { Loader } from "@/components/Chrome";
import { Hero } from "@/components/Hero";
import { Editorial } from "@/components/Editorial";
import { Stays } from "@/components/Stays";
import { Day } from "@/components/Day";
import { Packages } from "@/components/Packages";
import { Assurance, Members } from "@/components/Assurance";
import { Arrival, Closing } from "@/components/Closing";
import { getDict } from "@/lib/dict";
import { metaFor } from "@/lib/meta";
import { href, htmlLang, siteUrl, type Locale } from "@/lib/i18n";
import { postalAddress } from "@/lib/data";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "home", "/");
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  // 酒店的结构化数据：只写核实过的名字、地址和网址，不写评分、价格和星级
  const ld = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: "MEILI Resort Hotel Semporna",
    alternateName: t.meta.siteName,
    description: t.meta.home.desc,
    url: `${siteUrl}${href(lang)}`,
    image: `${siteUrl}/og.jpg`,
    inLanguage: htmlLang[lang],
    address: {
      "@type": "PostalAddress",
      addressLocality: postalAddress.locality,
      addressRegion: postalAddress.region,
      postalCode: postalAddress.postalCode,
      addressCountry: postalAddress.country,
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Loader />
      <Hero />
      <Editorial />
      <Stays />
      <Day />
      <Assurance />
      <Packages />
      <Members />
      <Arrival />
      <Closing />
    </>
  );
}
