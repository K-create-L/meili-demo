"use client";
// 子页面上的交互小件：打开询单、加入询单的开关、配套设施的展开、常见问题的搜索、相册的大图查看、点了才加载的地图。
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { InterestId, GalleryCat } from "@/lib/data";
import { img, type ImgKey } from "@/lib/images";
import { fmt } from "@/lib/i18n";
import { getLenis } from "@/lib/scroll";
import { useInquiry, type OpenOpts } from "./Inquiry";
import { useI18n } from "./I18n";
import { IconArrowRight, IconClose } from "./Icons";

export function AskButton({ opts, label, variant = "primary" }: { opts?: OpenOpts; label: string; variant?: "primary" | "ghost" | "light" }) {
  const { open } = useInquiry();
  return (
    <button type="button" className={`btn btn--${variant}`} onClick={() => open(opts)}>
      {label}
    </button>
  );
}

/** 加入询单 / 已加入（再点移出）；即将推出的项目写"开放时通知我"。 */
export function ToggleInterest({ id, name, soon, className = "btn btn--ghost" }: { id: InterestId; name: string; soon?: boolean; className?: string }) {
  const { picked, toggle } = useInquiry();
  const { t } = useI18n();
  const on = picked.includes(id);
  const label = on ? t.ui.added : soon ? t.ui.notify : t.ui.add;
  return (
    <button type="button" className={`${className} ${on ? "is-on" : ""}`} aria-pressed={on} aria-label={fmt(t.ui.addAria, { label, name })} onClick={() => toggle(id)}>
      {label}
    </button>
  );
}

/** 房内配套：五组，默认展开第一组；"全部展开 / 全部收起"一次切换。 */
export function Amenities({ groups, expand, collapse }: { groups: { title: string; items: string[] }[]; expand: string; collapse: string }) {
  const [openSet, setOpenSet] = useState<boolean[]>(() => groups.map((_, i) => i === 0));
  const all = openSet.every(Boolean);
  return (
    <div className="amen">
      <button type="button" className="amen__all" onClick={() => setOpenSet(groups.map(() => !all))} aria-expanded={all}>
        {all ? collapse : expand}
      </button>
      {groups.map((g, i) => (
        <details
          key={g.title}
          className="amen__group"
          open={openSet[i]}
          onToggle={(e) => {
            const v = (e.currentTarget as HTMLDetailsElement).open;
            setOpenSet((s) => (s[i] === v ? s : s.map((x, k) => (k === i ? v : x))));
          }}
        >
          <summary>
            <span>{g.title}</span>
            <span className="amen__n">{g.items.length}</span>
          </summary>
          <ul>
            {g.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

type FaqCat = { cat: string; items: { q: string; a: string }[] };

/** 常见问题：分类展开，可以搜索；每个问题都能一键写进询单。 */
export function FaqBrowser({ cats }: { cats: FaqCat[] }) {
  const { t } = useI18n();
  const { open } = useInquiry();
  const c = t.contact;
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      cats
        .map((g) => ({ ...g, items: g.items.filter((it) => !query || `${it.q} ${it.a}`.toLowerCase().includes(query)) }))
        .filter((g) => g.items.length > 0),
    [cats, query],
  );
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="faqb">
      <div className="faqb__search">
        <label htmlFor="faq-q" className="field__label">
          {c.faqSearch}
        </label>
        <input id="faq-q" type="search" value={q} placeholder={c.faqSearchPh} onChange={(e) => setQ(e.target.value)} />
        <p className="note" role="status" aria-live="polite">
          {fmt(c.faqCount, { n: total })}
        </p>
      </div>
      {total === 0 && <p className="faqb__empty">{c.faqEmpty}</p>}
      {shown.map((g) => (
        <section key={g.cat} className="faqb__cat" aria-label={g.cat}>
          <h3 className="faqb__h">{g.cat}</h3>
          {g.items.map((it) => (
            <details key={it.q} className="faqb__item" open={!!query}>
              <summary>{it.q}</summary>
              <div className="faqb__a">
                <p>{it.a}</p>
                <button type="button" className="faqb__ask" onClick={() => open({ focus: "note", note: fmt(c.faqAskNote, { q: it.q }) })}>
                  {c.faqAsk}
                </button>
              </div>
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}

/** 相册：按分类筛选的网格，点开是大图查看（方向键翻页、Esc 关闭、焦点留在查看器里，关掉回到原来那张）。 */
export function Gallery({ items }: { items: { img: ImgKey; cat: GalleryCat }[] }) {
  const { t } = useI18n();
  const g = t.gallery;
  const cats = ["all", ...Array.from(new Set(items.map((i) => i.cat)))] as ("all" | GalleryCat)[];
  const [cat, setCat] = useState<"all" | GalleryCat>("all");
  const list = cat === "all" ? items : items.filter((i) => i.cat === cat);
  const [at, setAt] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (at === null) return;
    const l = getLenis();
    l?.stop();
    document.documentElement.classList.add("drawer-open");
    box.current?.querySelector<HTMLElement>(".viewer__close")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setAt((i) => (i === null ? i : (i + 1) % list.length));
      if (e.key === "ArrowLeft") setAt((i) => (i === null ? i : (i - 1 + list.length) % list.length));
      if (e.key === "Tab" && box.current) {
        const f = box.current.querySelectorAll<HTMLElement>("button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      l?.start();
      document.documentElement.classList.remove("drawer-open");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at === null, list.length]);

  function close() {
    setAt(null);
    window.setTimeout(() => opener.current?.focus(), 0);
  }

  const cur = at === null ? null : list[at];
  return (
    <>
      <div className="gal__filter" role="group" aria-label={g.filter}>
        {cats.map((c) => (
          <button key={c} type="button" className={`chipbtn ${cat === c ? "is-on" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {g.cats[c]}
          </button>
        ))}
      </div>
      <ul className="gal">
        {list.map((it, i) => (
          <li key={it.img} className="gal__item">
            <button
              type="button"
              className="gal__btn"
              aria-label={fmt(g.open, { alt: t.img[it.img] })}
              onClick={(e) => {
                opener.current = e.currentTarget;
                setAt(i);
              }}
            >
              <Image src={img[it.img]} alt="" sizes="(min-width: 1024px) 400px, (min-width: 600px) 50vw, 100vw" placeholder="blur" quality={75} className="gal__img" />
            </button>
            {/* 标签放在按钮外面：按钮的可访问名称是"放大查看：图的说明"，不夹进标签文字 */}
            <span className="ai-label">{t.ui.ai}</span>
          </li>
        ))}
      </ul>
      {cur && at !== null && (
        <div className="viewer" role="dialog" aria-modal="true" aria-label={g.viewer} ref={box} data-lenis-prevent>
          <div className="viewer__scrim" onClick={close} />
          <figure className="viewer__fig">
            <div className="viewer__frame">
              <Image src={img[cur.img]} alt={t.img[cur.img]} sizes="100vw" placeholder="blur" quality={82} className="viewer__img" />
              <span className="ai-label">{t.ui.ai}</span>
            </div>
            <figcaption className="viewer__cap">
              <span className="viewer__count">{fmt(g.counter, { i: at + 1, n: list.length })}</span>
              {t.img[cur.img]}
            </figcaption>
          </figure>
          <button type="button" className="viewer__close icon-btn" onClick={close} aria-label={g.close}>
            <IconClose />
          </button>
          <button type="button" className="viewer__nav viewer__nav--prev icon-btn" onClick={() => setAt((at - 1 + list.length) % list.length)} aria-label={g.prev}>
            <IconArrowRight className="flip" />
          </button>
          <button type="button" className="viewer__nav viewer__nav--next icon-btn" onClick={() => setAt((at + 1) % list.length)} aria-label={g.next}>
            <IconArrowRight />
          </button>
        </div>
      )}
    </>
  );
}

/** 地图：默认不加载 Google 的任何东西；访客点了才嵌入，旁边始终有"在 Google 地图里打开"。 */
export function MapEmbed({ src, openUrl }: { src: string; openUrl: string }) {
  const { t } = useI18n();
  const l = t.location;
  const [on, setOn] = useState(false);
  return (
    <div className="mapbox">
      {on ? (
        <iframe className="mapbox__frame" src={src} title={l.mapFrame} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="mapbox__ph">
          <button type="button" className="btn btn--primary" onClick={() => setOn(true)}>
            {l.mapLoad}
          </button>
          <p className="note">{l.mapNote}</p>
        </div>
      )}
      <a className="link-arrow" href={openUrl} target="_blank" rel="noopener noreferrer">
        {l.mapOpen}
      </a>
    </div>
  );
}
