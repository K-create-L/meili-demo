import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { packages } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, type Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { AskButton } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/packages">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "packages", "/packages");
}

/** 客房套餐：共同包含的项目只写一次，每个套餐只列"另外包含"的，一眼看出差别。 */
export default async function PackagesPage({ params }: PageProps<"/[lang]/packages">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  const P = t.packages;
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={P.title} lead={P.lead} />

      <section className="psec psec--band" aria-labelledby="common-h">
        <h2 id="common-h" className="psec__h">
          {P.commonH}
        </h2>
        <ul className="ticks ticks--cols">
          {P.common.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <section className="psec" aria-label={P.title}>
        <ul className="pkgs">
          {packages.map((p) => {
            const c = P.items[p.slug];
            return (
              <li key={p.slug} className="pkg">
                <Media src={img[p.img]} alt={t.img[p.img]} sizes="(min-width: 1024px) 560px, 100vw" className="pkg__media" />
                <div className="pkg__copy">
                  <h3 className="pkg__title">
                    <Link href={href(lang, `/packages/${p.slug}`)}>{c.name}</Link>
                    {!p.ready && <span className="tag">{P.tbc}</span>}
                  </h3>
                  <p className="pkg__text">{c.short}</p>
                  <dl className="facts facts--sm">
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
                  {p.ready && c.extra.length > 0 && (
                    <>
                      <p className="pkg__sub">{P.extraH}</p>
                      <ul className="ticks">
                        {c.extra.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <div className="actions">
                    {p.ready ? (
                      <AskButton variant="ghost" label={P.ask} opts={{ interest: `pkg:${p.slug}`, type: "leisure" }} />
                    ) : (
                      <AskButton variant="ghost" label={t.ui.notify} opts={{ type: "leisure", focus: "note", note: fmt(t.ui.notifyNote, { name: c.name }) }} />
                    )}
                    <Link className="link-arrow" href={href(lang, `/packages/${p.slug}`)}>
                      {t.ui.details}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="note">{P.excludes}</p>
        <p className="note">{P.source}</p>
      </section>
    </div>
  );
}
