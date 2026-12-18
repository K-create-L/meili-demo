import type { Metadata } from "next";
import { getDict } from "@/lib/dict";
import { mapsEmbed, mapsUrl } from "@/lib/data";
import type { Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { AskButton, MapEmbed } from "@/components/Bits";
import { RouteMap } from "@/components/Closing";

export async function generateMetadata({ params }: PageProps<"/[lang]/location">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "location", "/location");
}

/** 位置与交通：地址、路线示意图、三段路各要多久（只写一个口径的区间）、晚到怎么办、出发前要准备的；地图点了才加载。 */
export default async function LocationPage({ params }: PageProps<"/[lang]/location">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  const L = t.location;
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={L.title} lead={L.lead}>
        <dl className="facts facts--sm">
          <div>
            <dt>{L.addressH}</dt>
            <dd lang="en">{L.address}</dd>
          </div>
        </dl>
      </PageHead>

      <section className="psec" id="route" aria-labelledby="route-h">
        <h2 id="route-h" className="psec__h">
          {L.routeH}
        </h2>
        <ol className="steps">
          {L.route.map((s, i) => (
            <li key={s.t} className="steps__item">
              <span className="steps__n" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="steps__t">{s.t}</h3>
              <p className="steps__d">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="note">{L.routeNote}</p>
        <RouteMap />
        <div className="actions">
          <AskButton variant="ghost" label={L.action} opts={{ focus: "note", note: L.note2 }} />
        </div>
      </section>

      <section className="psec psec--band" id="late" aria-labelledby="late-h">
        <h2 id="late-h" className="psec__h">
          {L.lateH}
        </h2>
        <p className="psec__text">{L.late}</p>
      </section>

      <section className="psec" id="tips" aria-labelledby="tips-h">
        <h2 id="tips-h" className="psec__h">
          {L.tipsH}
        </h2>
        <dl className="policy">
          {L.tips.map((x) => (
            <div key={x.k}>
              <dt>{x.k}</dt>
              <dd>{x.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="psec" id="map" aria-labelledby="map-h">
        <h2 id="map-h" className="psec__h">
          {L.mapH}
        </h2>
        <MapEmbed src={mapsEmbed} openUrl={mapsUrl} />
      </section>
    </div>
  );
}
