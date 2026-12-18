import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/dict";
import { cnyOf, experiences } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href, type Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Media } from "@/components/Media";
import { AskButton, ToggleInterest } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/experiences">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "experiences", "/experiences");
}

/** 体验列表：价格、时长、包含项目一行看完；勾选的项目进同一张询单，和住宿一起报价。 */
export default async function ExperiencesPage({ params }: PageProps<"/[lang]/experiences">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  const E = t.experiences;
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={E.title} lead={E.lead}>
        <div className="actions">
          <AskButton label={t.ui.start} />
        </div>
      </PageHead>

      <section className="psec" aria-label={E.title}>
        <ul className="exps">
          {experiences.map((e) => {
            const c = E.items[e.slug];
            const soon = e.status === "soon";
            return (
              <li key={e.slug} className="exp">
                <Media src={img[e.img]} alt={t.img[e.img]} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="exp__media" />
                <div className="exp__copy">
                  <h2 className="exp__title">
                    <Link href={href(lang, `/experiences/${e.slug}`)}>{c.name}</Link>
                    {soon && <span className="tag">{t.ui.soon}</span>}
                  </h2>
                  <p className="exp__text">{c.short}</p>
                  <p className="exp__price">
                    <strong>{fmt(t.ui.rm, { n: e.rm })}</strong> {t.units[e.unit]}
                    <span className="exp__cny">{fmt(t.ui.approx, { n: cnyOf(e.rm) })}</span>
                  </p>
                  <p className="exp__meta">
                    {E.durationH} · {c.duration}
                  </p>
                  <div className="actions">
                    <ToggleInterest id={`exp:${e.slug}`} name={c.name} soon={soon} className="btn btn--ghost btn--sm" />
                    <Link className="link-arrow" href={href(lang, `/experiences/${e.slug}`)}>
                      {t.ui.details}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="note">{E.weather}</p>
        <p className="note">{E.source}</p>
      </section>
    </div>
  );
}
