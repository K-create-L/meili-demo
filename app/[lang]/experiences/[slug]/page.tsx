import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { cnyOf, experienceSlugs, experiences, type ExperienceSlug } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, locales, type Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { AskButton, ToggleInterest } from "@/components/Bits";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((lang) => experienceSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/experiences/[slug]">): Promise<Metadata> {
  const { lang, slug } = (await params) as { lang: Locale; slug: ExperienceSlug };
  const c = getDict(lang).experiences.items[slug];
  return pageMeta(lang, `/experiences/${slug}`, c.name, c.lead);
}

/** 体验详情：标价、人民币粗估、时长、包含什么；酒店没公布包含项目的，照实写"还没有公布"。 */
export default async function ExperiencePage({ params }: PageProps<"/[lang]/experiences/[slug]">) {
  const { lang, slug } = (await params) as { lang: Locale; slug: ExperienceSlug };
  const t = getDict(lang);
  const E = t.experiences;
  const e = experiences.find((x) => x.slug === slug)!;
  const c = E.items[slug];
  const soon = e.status === "soon";
  const atSea = slug !== "aromatherapy-spa";
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={c.name} lead={c.lead} crumbs={[{ label: E.title, to: "/experiences" }]} tag={soon ? t.ui.soon : undefined}>
        <div className="actions">
          <ToggleInterest id={`exp:${slug}`} name={c.name} soon={soon} className="btn btn--primary" />
          <AskButton variant="ghost" label={t.ui.start} />
        </div>
      </PageHead>

      <Media src={img[e.img]} alt={t.img[e.img]} sizes="100vw" priority className="detail__media" />

      <section className="psec detail" aria-labelledby="facts-h">
        <h2 id="facts-h" className="sr-only">
          {c.name}
        </h2>
        <dl className="facts facts--grid">
          <div>
            <dt>{E.priceH}</dt>
            <dd>
              {fmt(t.ui.rm, { n: e.rm })} {t.units[e.unit]}
            </dd>
          </div>
          <div>
            <dt>{E.cnyH}</dt>
            <dd>{fmt(t.ui.approx, { n: cnyOf(e.rm) })}</dd>
          </div>
          <div>
            <dt>{E.durationH}</dt>
            <dd>{c.duration}</dd>
          </div>
        </dl>
      </section>

      <section className="psec" aria-labelledby="inc-h">
        <h2 id="inc-h" className="psec__h">
          {E.includesH}
        </h2>
        {c.includes.length > 0 ? (
          <ul className="ticks ticks--cols">
            {c.includes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <p className="psec__text">{E.includesTbc}</p>
        )}
        {atSea && <p className="note">{E.weather}</p>}
        <p className="note">{E.source}</p>
      </section>

      <section className="psec" aria-labelledby="ot-h">
        <h2 id="ot-h" className="psec__h">
          {E.moreH}
        </h2>
        <ul className="minis">
          {experiences
            .filter((x) => x.slug !== slug)
            .map((o) => (
              <li key={o.slug} className="mini">
                <Link href={href(lang, `/experiences/${o.slug}`)} className="mini__link">
                  <span className="mini__title">{E.items[o.slug].name}</span>
                  <span className="mini__meta">
                    {fmt(t.ui.rm, { n: o.rm })} {t.units[o.unit]} · {E.items[o.slug].duration}
                  </span>
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
