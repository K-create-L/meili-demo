"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { img } from "@/lib/images";
import { legalKeys } from "@/lib/data";
import { fmt, href } from "@/lib/i18n";
import { measure, onScroll, reducedMotion } from "@/lib/scroll";
import { Media } from "./Media";
import { InquiryBar, useInquiry } from "./Inquiry";
import { useI18n } from "./I18n";
import { HomeAnchor, LangSwitch } from "./Chrome";
import { openConsentSettings } from "./Consent";

/**
 * 婆罗洲东南岸的路线示意图。陆地、机场、码头、度假村和诗巴丹都是示意位置，不按比例；
 * 路线在进入视口时从西往东画出来（只动 clip-path）。读屏读下面的有序列表，图本身对读屏隐藏。首页和"位置"页共用。
 */
export function RouteMap() {
  const { t, lang } = useI18n();
  const a = t.home.arrival;
  const [fly, airport, jetty, boat] = a.steps;
  // 中文版在地名后面补英文原名；英文、马来文版地名本身就是原名，不重复
  const orig = (name: string) => (lang === "zh" ? <tspan lang="en"> {name}</tspan> : null);
  return (
    <figure className="map" data-reveal>
      <svg className="map__svg" viewBox="0 0 1240 440" aria-hidden="true" focusable="false">
        <path
          className="map__landmass"
          d="M0 0H1240V44C1196 58 1150 66 1104 82C1052 100 1004 118 968 140C934 160 904 172 872 176C842 180 818 168 792 174C764 180 752 200 728 208C706 216 684 210 660 218C620 232 584 258 540 268C492 279 446 270 398 284C352 298 318 322 268 330C214 338 160 326 104 338C62 346 28 350 0 354Z"
        />
        <path
          className="map__coast"
          d="M1240 44C1196 58 1150 66 1104 82C1052 100 1004 118 968 140C934 160 904 172 872 176C842 180 818 168 792 174C764 180 752 200 728 208C706 216 684 210 660 218C620 232 584 258 540 268C492 279 446 270 398 284C352 298 318 322 268 330C214 338 160 326 104 338C62 346 28 350 0 354"
        />
        <text className="map__area" x="470" y="96">
          {a.sabah}{orig("Sabah")}
        </text>
        <text className="map__area map__area--sea" x="560" y="404">
          {a.sea}{orig("Celebes Sea")}
        </text>
        <path className="map__isle" d="M1052 404c2-6 9-9 15-7 6 2 9 6 7 10-2 5-9 7-15 5-5-1-9-4-7-8Z" />
        <text className="map__s" x="1082" y="409">
          {a.sipadan}{orig("Sipadan")}
        </text>

        <g className="map__route">
          <path className="map__flight" d="M24 24C90 70 190 170 236 300" />
          <path className="map__road" d="M236 300C330 292 420 262 520 250C600 240 660 222 726 209" />
          <path className="map__boat" d="M726 209C790 244 852 270 920 302" />
          <circle className="map__dot" cx="236" cy="300" r="6" />
          <circle className="map__dot" cx="726" cy="209" r="6" />
          <circle className="map__ring" cx="920" cy="302" r="15" />
          <circle className="map__dot map__dot--meili" cx="920" cy="302" r="6" />
        </g>

        <text className="map__t" x="108" y="52">
          {fly.title}
        </text>
        <text className="map__s" x="108" y="74">
          {fly.place}
        </text>
        <text className="map__t" x="236" y="370" textAnchor="middle">
          {airport.title}
        </text>
        <text className="map__s" x="236" y="392" textAnchor="middle" lang="en">
          {airport.place}
        </text>
        <text className="map__t" x="726" y="150" textAnchor="middle">
          {jetty.title}
        </text>
        <text className="map__s" x="726" y="172" textAnchor="middle" lang="en">
          {jetty.place}
        </text>
        <text className="map__t" x="948" y="300">
          {boat.title}
        </text>
        <text className="map__s" x="948" y="322" lang="en">
          {boat.place}
        </text>
      </svg>
      <ol className="sr-only" aria-label={a.routeLabel}>
        {a.steps.map((s) => (
          <li key={s.title}>
            {s.title}, {s.place}
          </li>
        ))}
      </ol>
      <figcaption className="note map__note">{a.note}</figcaption>
    </figure>
  );
}

/** 如何抵达：路线示意图、两段时长（据酒店资料）和"出发前常问"。 */
export function Arrival() {
  const { open } = useInquiry();
  const { t, lang } = useI18n();
  const a = t.home.arrival;
  const faq = t.home.faq;
  return (
    <section className="arrival" id="arrival" aria-labelledby="ar-h">
      <div className="arrival__top">
        <h2 id="ar-h" className="h-section">
          {a.heading}
        </h2>
        <div className="arrival__side">
          <p className="arrival__text">{a.text}</p>
          <dl className="arrival__facts">
            {a.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="note">{a.factsNote}</p>
          <div className="arrival__actions">
            <button className="btn btn--ghost" onClick={() => open({ focus: "note", note: a.note2 })}>
              {a.action}
            </button>
            <Link className="link-arrow" href={href(lang, "/location")}>
              {a.more}
            </Link>
          </div>
        </div>
      </div>
      <RouteMap />

      {/* 出发前常问：点一个问题就写进询单备注；答案在"联系"页的常见问题里 */}
      <div className="faq">
        <h3 className="faq__h">{faq.heading}</h3>
        <p className="faq__text">{faq.text}</p>
        <ul className="faq__list">
          {faq.items.map((q) => (
            <li key={q}>
              <button className="faq__q" data-ask={faq.write} aria-label={fmt(faq.askAria, { q })} onClick={() => open({ focus: "note", note: fmt(faq.ask, { q }) })}>
                {q}
              </button>
            </li>
          ))}
        </ul>
        <Link className="link-arrow faq__all" href={href(lang, "/contact#faq")}>
          {faq.all}
        </Link>
      </div>
    </section>
  );
}

/** 夜间收尾：整屏夜景，影像比页面滚得慢一点（视差），标题和询单条浮在上面。 */
export function Closing() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    let box = measure(el);
    let vh = window.innerHeight;
    const ro = new ResizeObserver(() => {
      box = measure(el);
      vh = window.innerHeight;
    });
    ro.observe(document.body);
    const off = onScroll((y) => {
      // 区块从视口底部进入时 p=0，从顶部离开时 p=1
      const p = (y + vh - box.top) / (vh + box.height);
      if (p < -0.1 || p > 1.1 || !media.current) return;
      media.current.style.transform = `translate3d(0, ${((0.5 - p) * 0.16 * box.height).toFixed(1)}px, 0)`;
    });
    return () => {
      off();
      ro.disconnect();
    };
  }, []);

  return (
    <section className="closing" aria-labelledby="cl-h" ref={root} data-tone="image">
      <div className="closing__parallax" ref={media}>
        <Media src={img.night} alt={t.img.night} sizes="100vw" className="closing__media" label={false} />
      </div>
      <div className="closing__shade" />
      <span className="ai-label">{t.ui.ai}</span>
      <div className="closing__copy" data-reveal data-hdr-text>
        <h2 id="cl-h" className="closing__title">
          {t.home.closing.title}
        </h2>
        <InquiryBar />
      </div>
    </section>
  );
}

export function Footer() {
  const { open } = useInquiry();
  const { t, lang } = useI18n();
  const f = t.footer;
  const P = t.nav.pages;
  return (
    <footer className="footer" data-tone="dark">
      <h2 className="sr-only">{f.heading}</h2>
      <div className="footer__grid">
        <nav aria-label={f.stay} className="footer__col">
          <h3 className="footer__h">{f.stay}</h3>
          <ul>
            <li>
              <Link href={href(lang, "/rooms")}>{t.meta.rooms.title}</Link>
            </li>
            <li>
              <Link href={href(lang, "/rooms/panorama-terrace-room")}>{t.rooms.items["panorama-terrace-room"].name}</Link>
            </li>
            <li>
              <Link href={href(lang, "/packages")}>{t.meta.packages.title}</Link>
            </li>
            <li>
              <HomeAnchor to="#members">{t.home.members.heading}</HomeAnchor>
            </li>
          </ul>
        </nav>
        <nav aria-label={f.explore} className="footer__col">
          <h3 className="footer__h">{f.explore}</h3>
          <ul>
            <li>
              <Link href={href(lang, "/experiences")}>{P.experiences}</Link>
            </li>
            <li>
              <HomeAnchor to="#day">{t.home.day.label}</HomeAnchor>
            </li>
            <li>
              <Link href={href(lang, "/gallery")}>{P.gallery}</Link>
            </li>
            <li>
              <Link href={href(lang, "/location")}>{t.meta.location.title}</Link>
            </li>
            <li>
              <Link href={href(lang, "/contact#faq")}>{t.contact.faqH}</Link>
            </li>
          </ul>
        </nav>
        <div className="footer__col">
          <h3 className="footer__h">{f.contactH}</h3>
          <dl className="footer__contact">
            {f.contact.map((c, i) => (
              <div key={c.k}>
                <dt>{c.k}</dt>
                <dd>
                  {c.v}
                  {i === 2 && <Pending />}
                </dd>
              </div>
            ))}
          </dl>
          <p className="footer__qr">
            {f.qr}
            <Pending />
          </p>
          <div className="footer__btns">
            <button className="btn btn--light btn--sm" onClick={() => open()}>
              {t.ui.start}
            </button>
            <Link className="footer__link" href={href(lang, "/contact")}>
              {P.contact}
            </Link>
          </div>
        </div>
        <div className="footer__col footer__notes">
          <h3 className="footer__h">{f.notesH}</h3>
          {f.notes.map((n) => (
            <p key={n} className="footer__p">
              {n}
            </p>
          ))}
        </div>
      </div>
      {/* 巨型字标是纯装饰：字放在 CSS 伪元素里，不进正文，读屏和复制都不会碰到 */}
      <div className="footer__mark" aria-hidden="true" />
      <div className="footer__bottom">
        <ul className="footer__pages" aria-label={f.legalLabel}>
          {legalKeys.map((k) => (
            <li key={k}>
              <Link href={href(lang, `/${k}`)}>{t.legal[k]}</Link>
            </li>
          ))}
          <li>
            <button type="button" className="footer__cookie" onClick={openConsentSettings}>
              {f.cookieSettings}
            </button>
          </li>
        </ul>
        <div className="footer__end">
          <LangSwitch className="footer__langs" />
          <p className="footer__legal">{f.copyright}</p>
        </div>
      </div>
    </footer>
  );
}

/** 待酒店补齐的版位统一用这枚批注（第四轮评审 F10）：给甲方看时提醒要补什么；地址带 ?public 时整枚隐藏，访客看不到半成品。 */
export function Pending() {
  const { t } = useI18n();
  return <span className="pending">{t.ui.pending}</span>;
}
