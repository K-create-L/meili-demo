"use client";
import { useEffect, useRef } from "react";
import { arrival, closing, faq, footer } from "@/lib/content";
import { img } from "@/lib/images";
import { measure, onScroll, reducedMotion, scrollToHash } from "@/lib/scroll";
import { Media } from "./Media";
import { InquiryBar, useInquiry } from "./Inquiry";

/**
 * 如何抵达：婆罗洲东南岸的路线示意图。陆地、机场、码头、度假村和诗巴丹都是示意位置，不按比例；
 * 路线在进入视口时从西往东画出来（只动 clip-path）。读屏读下面的有序列表，图本身对读屏隐藏。
 */
export function Arrival() {
  const { open } = useInquiry();
  return (
    <section className="arrival" id="arrival" aria-labelledby="ar-h">
      <div className="arrival__top">
        <h2 id="ar-h" className="h-section">
          {arrival.heading}
        </h2>
        <div className="arrival__side">
          <p className="arrival__text">{arrival.text}</p>
          <dl className="arrival__facts">
            {arrival.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v || <Pending />}</dd>
              </div>
            ))}
          </dl>
          <button className="btn btn--ghost" onClick={() => open({ focus: "note", note: arrival.note2 })}>
            {arrival.action}
          </button>
        </div>
      </div>
      <figure className="map" data-reveal>
        <svg className="map__svg" viewBox="0 0 1240 440" aria-hidden="true" focusable="false">
          <path
            className="map__landmass"
            d="M0 0H1240V44C1196 58 1150 66 1104 82C1052 100 1004 118 968 140C934 160 904 172 872 176C842 180 818 168 792 174C764 180 752 200 728 208C706 216 684 210 660 218C620 232 584 258 540 268C492 279 446 270 398 284C352 298 318 322 268 330C214 338 160 326 104 338C62 346 28 350 0 354Z"
          />
          <path className="map__coast" d="M1240 44C1196 58 1150 66 1104 82C1052 100 1004 118 968 140C934 160 904 172 872 176C842 180 818 168 792 174C764 180 752 200 728 208C706 216 684 210 660 218C620 232 584 258 540 268C492 279 446 270 398 284C352 298 318 322 268 330C214 338 160 326 104 338C62 346 28 350 0 354" />
          <text className="map__area" x="470" y="96">
            沙巴州 <tspan lang="en">Sabah</tspan>
          </text>
          <text className="map__area map__area--sea" x="560" y="404">
            西里伯斯海 <tspan lang="en">Celebes Sea</tspan>
          </text>
          <path className="map__isle" d="M1052 404c2-6 9-9 15-7 6 2 9 6 7 10-2 5-9 7-15 5-5-1-9-4-7-8Z" />
          <text className="map__s" x="1082" y="409">
            诗巴丹 <tspan lang="en">Sipadan</tspan>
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
            国际航班
          </text>
          <text className="map__s" x="108" y="74">
            从中国出发
          </text>
          <text className="map__t" x="236" y="370" textAnchor="middle">
            斗湖机场
          </text>
          <text className="map__s" x="236" y="392" textAnchor="middle" lang="en">
            Tawau, Sabah
          </text>
          <text className="map__t" x="726" y="150" textAnchor="middle">
            仙本那码头
          </text>
          <text className="map__s" x="726" y="172" textAnchor="middle" lang="en">
            Semporna
          </text>
          <text className="map__t" x="948" y="300">
            快艇登岛
          </text>
          <text className="map__s" x="948" y="322" lang="en">
            MEILI
          </text>
        </svg>
        <ol className="sr-only" aria-label="登岛路线">
          {arrival.steps.map((s) => (
            <li key={s.key}>
              {s.title}，{s.place}
            </li>
          ))}
        </ol>
        <figcaption className="note map__note">{arrival.note}</figcaption>
      </figure>

      {/* 出发前常问：只列问题，不编答案；点一个问题就写进询单备注（第四轮评审 F16） */}
      <div className="faq">
        <h3 className="faq__h">{faq.heading}</h3>
        <p className="faq__text">{faq.text}</p>
        <ul className="faq__list">
          {faq.items.map((q) => (
            <li key={q}>
              <button className="faq__q" aria-label={`写进询单：${q}`} onClick={() => open({ focus: "note", note: `想问：${q}` })}>
                {q}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 夜间收尾：整屏夜景，影像比页面滚得慢一点（视差），标题和询单条浮在上面。 */
export function Closing() {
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
        <Media src={img.night} alt={closing.alt} sizes="100vw" className="closing__media" label={false} />
      </div>
      <div className="closing__shade" />
      <span className="ai-label">AI 生成示意</span>
      <div className="closing__copy" data-reveal data-hdr-text>
        <h2 id="cl-h" className="closing__title">
          {closing.title}
        </h2>
        <InquiryBar />
      </div>
    </section>
  );
}

export function Footer() {
  const { open } = useInquiry();
  return (
    <footer className="footer" data-tone="dark">
      <h2 className="sr-only">页脚</h2>
      <div className="footer__grid">
        {footer.columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="footer__col">
            <h3 className="footer__h">{col.title}</h3>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHash(l.href);
                    }}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="footer__col">
          <h3 className="footer__h">联系</h3>
          <dl className="footer__contact">
            {footer.contact.map((c) => (
              <div key={c.k}>
                <dt>{c.k}</dt>
                <dd>
                  {c.v}
                  {c.pending && <Pending />}
                </dd>
              </div>
            ))}
          </dl>
          <p className="footer__qr">
            企业微信二维码
            <Pending />
          </p>
          <button className="btn btn--light btn--sm" onClick={() => open()}>
            开始定制
          </button>
        </div>
        <div className="footer__col footer__notes">
          <h3 className="footer__h">说明</h3>
          {footer.notes.map((n) => (
            <p key={n} className="footer__p">
              {n}
            </p>
          ))}
        </div>
      </div>
      {/* 巨型字标是纯装饰：字放在 CSS 伪元素里，不进正文，读屏和复制都不会碰到 */}
      <div className="footer__mark" aria-hidden="true" />
      <div className="footer__bottom">
        <ul className="footer__pages" aria-label="法律与合规页面">
          {footer.legalPages.map((x) => (
            <li key={x}>{x}（筹备中）</li>
          ))}
        </ul>
        <p className="footer__legal">
          {footer.lang}。{footer.legalNote} {footer.legal}
        </p>
      </div>
    </footer>
  );
}

/** 待酒店补齐的版位统一用这枚批注（第四轮评审 F10）：给甲方看时提醒要补什么；地址带 ?public 时整枚隐藏，访客看不到半成品。 */
export function Pending() {
  return <span className="pending">上线前由酒店补齐</span>;
}
