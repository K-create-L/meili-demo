import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { packages, roomSlugs, rooms, type RoomSlug } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, locales, type Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { Amenities, AskButton } from "@/components/Bits";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((lang) => roomSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/rooms/[slug]">): Promise<Metadata> {
  const { lang, slug } = (await params) as { lang: Locale; slug: RoomSlug };
  const c = getDict(lang).rooms.items[slug];
  return pageMeta(lang, `/rooms/${slug}`, c.name, c.lead);
}

/** 房型详情：能订的有实景示意图、房内配套和"询问这间房"；即将推出的没有图、没有"预订"，只能登记"开放时通知我"。 */
export default async function RoomPage({ params }: PageProps<"/[lang]/rooms/[slug]">) {
  const { lang, slug } = (await params) as { lang: Locale; slug: RoomSlug };
  const t = getDict(lang);
  const R = t.rooms;
  const r = rooms.find((x) => x.slug === slug)!;
  const c = R.items[slug];
  const soon = r.status === "soon";
  const others = rooms.filter((x) => x.slug !== slug);
  const facts = [
    { k: R.facts.area, v: fmt(R.areaFmt, { m2: r.m2, sqft: r.sqft.toLocaleString("en") }) },
    { k: R.facts.guests, v: c.guests },
    { k: R.facts.bed, v: c.bed },
    { k: R.facts.bath, v: c.bath },
    { k: R.facts.view, v: c.view },
    { k: R.facts.style, v: c.style },
  ];
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={c.name} lead={c.lead} crumbs={[{ label: R.title, to: "/rooms" }]} tag={soon ? t.ui.soon : undefined}>
        <div className="actions">
          {soon ? (
            <AskButton label={t.ui.notify} opts={{ type: "leisure", focus: "note", note: fmt(t.ui.notifyNote, { name: c.name }) }} />
          ) : (
            <AskButton label={R.ask} opts={{ interest: `room:${slug}`, type: "leisure" }} />
          )}
        </div>
      </PageHead>

      {r.img ? (
        <Media src={img[r.img]} alt={t.img[r.img]} sizes="100vw" priority className="detail__media" />
      ) : (
        <div className="noimg" role="img" aria-label={`${c.name} · ${R.noPhoto}`}>
          <p className="noimg__area">
            {r.m2}
            <span>㎡</span>
          </p>
          <p className="noimg__text">{R.noPhoto}</p>
        </div>
      )}

      <section className="psec detail" aria-labelledby="facts-h">
        <h2 id="facts-h" className="sr-only">
          {c.name}
        </h2>
        <dl className="facts facts--grid">
          {facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="psec" aria-labelledby="am-h">
        <h2 id="am-h" className="psec__h">
          {R.amenitiesH}
        </h2>
        {soon ? <p className="psec__text">{R.amenitiesSoon}</p> : <Amenities groups={R.amenities} expand={R.expandAll} collapse={R.collapseAll} />}
      </section>

      {!soon && (
        <section className="psec psec--band" aria-labelledby="pk-h">
          <h2 id="pk-h" className="psec__h">
            {R.packagesH}
          </h2>
          <ul className="linklist">
            {packages
              .filter((p) => p.room === slug)
              .map((p) => (
                <li key={p.slug}>
                  <Link className="link-arrow" href={href(lang, `/packages/${p.slug}`)}>
                    {t.packages.items[p.slug].name}
                  </Link>
                  <span className="linklist__note">{t.packages.items[p.slug].short}</span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className="psec" aria-labelledby="ot-h">
        <h2 id="ot-h" className="psec__h">
          {R.otherH}
        </h2>
        <ul className="minis">
          {others.map((o) => (
            <li key={o.slug} className="mini">
              <Link href={href(lang, `/rooms/${o.slug}`)} className="mini__link">
                <span className="mini__title">{R.items[o.slug].name}</span>
                <span className="mini__meta">
                  {o.m2} ㎡ · {fmt(R.upTo, { n: o.adults })}
                  {o.status === "soon" && <span className="tag">{t.ui.soon}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="note">{R.source}</p>
      </section>
    </div>
  );
}
