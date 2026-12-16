"use client";
import { stays } from "@/lib/content";
import { img } from "@/lib/images";
import { Media } from "./Media";
import { useInquiry } from "./Inquiry";

/** 三张竖卡（裁切揭示加上移，依次错开 240ms），下面是唯一可订的全景露台房：一张房间宽图加三项事实。 */
export function Stays() {
  const { open } = useInquiry();
  const r = stays.room;
  return (
    <section className="stays" id="stays" aria-labelledby="stays-h">
      <h2 id="stays-h" className="h-section stays__h">
        {stays.heading}
      </h2>
      <div className="stays__row" data-reveal>
        {stays.cards.map((c, i) => (
          <article key={c.key} id={c.id} className="card" style={{ ["--i" as string]: i }}>
            <Media src={img.stay[c.key as keyof typeof img.stay]} alt={c.alt} sizes="(min-width: 1024px) 400px, 90vw" className="card__media" />
            <div className="card__shade" />
            <div className="card__copy">
              <h3 className="card__title">{c.title}</h3>
              <p className="card__text">{c.text}</p>
              {c.href ? (
                <a className="btn btn--ghost-light btn--sm" href={c.href}>
                  {c.action}
                </a>
              ) : (
                <button className="btn btn--ghost-light btn--sm" onClick={() => open({ type: c.type, focus: "note", note: c.note })}>
                  {c.action}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="room">
        <span id={r.id} className="room__anchor" aria-hidden="true" />
        <Media src={img.room} alt={r.alt} sizes="(min-width: 1320px) 800px, 62vw" className="room__media" />
        <div className="room__copy">
          <h3 className="room__title">{r.title}</h3>
          <dl className="room__facts">
            {r.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="room__more">{r.more}</p>
          <button className="btn btn--primary" onClick={() => open({ interest: r.interest, type: "度假" })}>
            {r.action}
          </button>
        </div>
      </div>
    </section>
  );
}
