import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { packageSlugs, packages, type PackageSlug } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, locales, type Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { AskButton } from "@/components/Bits";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((lang) => packageSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/packages/[slug]">): Promise<Metadata> {
  const { lang, slug } = (await params) as { lang: Locale; slug: PackageSlug };
  const t = getDict(lang);
  const c = t.packages.items[slug];
  return pageMeta(lang, `/packages/${slug}`, c.name, `${c.short} ${t.packages.lead}`);
}

/** 套餐详情：包含什么（共同的加另外的）、不包含什么、适合谁、最少住几晚；内容没公布的套餐只能登记。 */
export default async function PackagePage({ params }: PageProps<"/[lang]/packages/[slug]">) {
  const { lang, slug } = (await params) as { lang: Locale; slug: PackageSlug };
  const t = getDict(lang);
  const P = t.packages;
  const p = packages.find((x) => x.slug === slug)!;
  const c = P.items[slug];
  const room = t.rooms.items[p.room];
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={c.name} lead={c.short} crumbs={[{ label: P.title, to: "/packages" }]} tag={p.ready ? undefined : P.tbc}>
        <div className="actions">
          {p.ready ? (
            <AskButton label={P.ask} opts={{ interest: `pkg:${slug}`, type: "leisure" }} />
          ) : (
            <AskButton label={t.ui.notify} opts={{ type: "leisure", focus: "note", note: fmt(t.ui.notifyNote, { name: c.name }) }} />
          )}
        </div>
      </PageHead>

      <Media src={img[p.img]} alt={t.img[p.img]} sizes="100vw" priority className="detail__media" />

      <section className="psec detail" aria-labelledby="facts-h">
        <h2 id="facts-h" className="sr-only">
          {c.name}
        </h2>
        <dl className="facts facts--grid">
          <div>
            <dt>{P.roomH}</dt>
            <dd>
              <Link href={href(lang, `/rooms/${p.room}`)}>{room.name}</Link>
            </dd>
          </div>
          <div>
            <dt>{P.forH}</dt>
            <dd>{c.for}</dd>
          </div>
          <div>
            <dt>{P.nightsH}</dt>
            <dd>{p.minNights ? fmt(P.nights, { n: p.minNights }) : P.noMin}</dd>
          </div>
          <div>
            <dt>{P.priceH}</dt>
            <dd>{t.ui.onRequest}</dd>
          </div>
        </dl>
      </section>

      <section className="psec split" aria-labelledby="inc-h">
        <div>
          <h2 id="inc-h" className="psec__h">
            {P.includesH}
          </h2>
          {p.ready ? (
            <ul className="ticks">
              {[...P.common, ...c.extra].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          ) : (
            <p className="psec__text">{P.tbcText}</p>
          )}
        </div>
        <div>
          <h2 className="psec__h">{P.excludesH}</h2>
          <p className="psec__text">{P.excludes}</p>
        </div>
      </section>

      <section className="psec" aria-labelledby="ot-h">
        <h2 id="ot-h" className="psec__h">
          {P.otherH}
        </h2>
        <ul className="minis">
          {packages
            .filter((x) => x.slug !== slug)
            .map((o) => (
              <li key={o.slug} className="mini">
                <Link href={href(lang, `/packages/${o.slug}`)} className="mini__link">
                  <span className="mini__title">{P.items[o.slug].name}</span>
                  <span className="mini__meta">{P.items[o.slug].short}</span>
                </Link>
              </li>
            ))}
        </ul>
        <p className="note">{P.source}</p>
      </section>
    </div>
  );
}
