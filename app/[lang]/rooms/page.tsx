import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { rooms } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, type Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead, Verify } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { AskButton } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/rooms">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "rooms", "/rooms");
}

/** 房型列表：先放现在能订的，再把即将推出的集中成一组（不能预订，只能登记），最后是入住须知。 */
export default async function RoomsPage({ params }: PageProps<"/[lang]/rooms">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  const R = t.rooms;
  const open = rooms.filter((r) => r.status === "open");
  const soon = rooms.filter((r) => r.status === "soon");
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={R.title} lead={R.lead} />

      <section className="psec" aria-labelledby="open-h">
        <h2 id="open-h" className="psec__h">
          {R.openH}
        </h2>
        {open.map((r) => {
          const c = R.items[r.slug];
          return (
            <article key={r.slug} className="feature">
              {r.img && <Media src={img[r.img]} alt={t.img[r.img]} sizes="(min-width: 1024px) 760px, 100vw" className="feature__media" />}
              <div className="feature__copy">
                <h3 className="feature__title">
                  <Link href={href(lang, `/rooms/${r.slug}`)}>{c.name}</Link>
                </h3>
                <p className="feature__text">{c.short}</p>
                <dl className="facts">
                  <div>
                    <dt>{R.facts.area}</dt>
                    <dd>{fmt(R.areaFmt, { m2: r.m2, sqft: r.sqft.toLocaleString("en") })}</dd>
                  </div>
                  <div>
                    <dt>{R.facts.guests}</dt>
                    <dd>{fmt(R.upTo, { n: r.adults })}</dd>
                  </div>
                  <div>
                    <dt>{R.facts.bed}</dt>
                    <dd>{c.bed}</dd>
                  </div>
                </dl>
                <div className="actions">
                  <AskButton label={R.ask} opts={{ interest: `room:${r.slug}`, type: "leisure" }} />
                  <Link className="link-arrow" href={href(lang, `/rooms/${r.slug}`)}>
                    {t.ui.details}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="psec" aria-labelledby="soon-h">
        <div className="psec__head">
          <h2 id="soon-h" className="psec__h">
            {R.soonH}
          </h2>
          <p className="psec__text">{R.soonText}</p>
        </div>
        <ul className="soon">
          {soon.map((r) => {
            const c = R.items[r.slug];
            return (
              <li key={r.slug} className="soon__card">
                <p className="soon__area" aria-hidden="true">
                  {r.m2}
                  <span>㎡</span>
                </p>
                <span className="tag">{t.ui.soon}</span>
                <h3 className="soon__title">
                  <Link href={href(lang, `/rooms/${r.slug}`)}>{c.name}</Link>
                </h3>
                <p className="soon__text">{c.short}</p>
                <dl className="facts facts--sm">
                  <div>
                    <dt>{R.facts.area}</dt>
                    <dd>{fmt(R.areaFmt, { m2: r.m2, sqft: r.sqft.toLocaleString("en") })}</dd>
                  </div>
                  <div>
                    <dt>{R.facts.guests}</dt>
                    <dd>{fmt(R.upTo, { n: r.adults })}</dd>
                  </div>
                  <div>
                    <dt>{R.facts.bed}</dt>
                    <dd>{c.bed}</dd>
                  </div>
                </dl>
                <AskButton variant="ghost" label={t.ui.notify} opts={{ type: "leisure", focus: "note", note: fmt(t.ui.notifyNote, { name: c.name }) }} />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="psec psec--band" aria-labelledby="pk-h">
        <h2 id="pk-h" className="psec__h">
          {R.packagesH}
        </h2>
        <p className="psec__text">{R.packagesText}</p>
        <Link className="link-arrow" href={href(lang, "/packages")}>
          {R.packagesLink}
        </Link>
      </section>

      <section className="psec" id="policy" aria-labelledby="po-h">
        <h2 id="po-h" className="psec__h">
          {R.policyH}
        </h2>
        <dl className="policy">
          {R.policy.map((p, i) => (
            <div key={p.k}>
              <dt>{p.k}</dt>
              <dd>
                {p.v}
                {i === 0 && <Verify t={t} />}
              </dd>
            </div>
          ))}
        </dl>
        <p className="note">{R.source}</p>
      </section>
    </div>
  );
}
