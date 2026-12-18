"use client";
import Link from "next/link";
import { img, type ImgKey } from "@/lib/images";
import { href } from "@/lib/i18n";
import { Media } from "./Media";
import { useInquiry, type TripType } from "./Inquiry";
import { useI18n } from "./I18n";

// 卡片按钮只做按钮上写的事：有 href 的跳到房间，有 note 的打开询单并在备注里起个头，不替访客勾选具体套餐（第四轮评审 F26、F27）。
const cards: { key: "villa" | "dive" | "dine"; id: string; img: ImgKey; href?: string; type?: TripType }[] = [
  { key: "villa", id: "stay-villa", img: "stayVilla", href: "#room" },
  { key: "dive", id: "stay-dive", img: "stayDive", type: "dive" },
  { key: "dine", id: "stay-dine", img: "stayDine" },
];

/** 三张竖卡（裁切揭示加上移，依次错开 240ms），下面是唯一可订的全景露台房：一张房间宽图加三项事实。 */
export function Stays() {
  const { open } = useInquiry();
  const { t, lang } = useI18n();
  const s = t.home.stays;
  const room = t.rooms.items["panorama-terrace-room"];
  return (
    <section className="stays" id="stays" aria-labelledby="stays-h">
      <h2 id="stays-h" className="h-section stays__h">
        {s.heading}
      </h2>
      <div className="stays__row" data-reveal>
        {cards.map((c, i) => {
          const copy = s[c.key];
          return (
            <article key={c.key} id={c.id} className="card" style={{ ["--i" as string]: i }}>
              <Media src={img[c.img]} alt={t.img[c.img]} sizes="(min-width: 1024px) 400px, 90vw" className="card__media" />
              <div className="card__shade" />
              <div className="card__copy">
                <h3 className="card__title">{copy.title}</h3>
                <p className="card__text">{copy.text}</p>
                {c.href ? (
                  <a className="btn btn--ghost-light btn--sm" href={c.href}>
                    {copy.action}
                  </a>
                ) : (
                  <button className="btn btn--ghost-light btn--sm" onClick={() => open({ type: c.type, focus: "note", note: "note" in copy ? copy.note : undefined })}>
                    {copy.action}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="room">
        <span id="room" className="room__anchor" aria-hidden="true" />
        <Media src={img.room} alt={t.img.room} sizes="(min-width: 1320px) 800px, 62vw" className="room__media" />
        <div className="room__copy">
          <h3 className="room__title">{room.name}</h3>
          <dl className="room__facts">
            {s.room.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="room__more">{s.room.more}</p>
          <div className="room__actions">
            <button className="btn btn--primary" onClick={() => open({ interest: "room:panorama-terrace-room", type: "leisure" })}>
              {s.room.action}
            </button>
            <Link className="link-arrow" href={href(lang, "/rooms")}>
              {s.room.all}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
