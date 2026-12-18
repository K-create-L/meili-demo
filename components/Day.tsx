"use client";
import { useEffect, useRef, useState } from "react";
import { img, type ImgKey } from "@/lib/images";
import type { InterestId } from "@/lib/data";
import { fmt } from "@/lib/i18n";
import { useI18n } from "./I18n";
import { getLenis, measure, onScroll } from "@/lib/scroll";
import { Media } from "./Media";
import { useInquiry } from "./Inquiry";

// 五个时刻里不随语言变的部分：时间、配图、文字放在哪一边、按钮是"加入询单"（interest）还是"打开询单写备注"（note）。
const meta: { time: string; img: ImgKey; side: "left" | "right"; interest?: InterestId }[] = [
  { time: "09:00", img: "day0900", side: "left" },
  { time: "11:00", img: "day1100", side: "right", interest: "sipadan" },
  { time: "15:30", img: "day1530", side: "left" },
  { time: "17:30", img: "day1730", side: "left" },
  { time: "21:00", img: "day2100", side: "left" },
];
const n = meta.length;
// 每个时刻占 70% 屏的滚动距离（整段 450svh，比一屏一个时刻短四分之一）。
// PageDown 一次滚 87.5% 屏，会越过一个时刻，所以钉住期间由下面的按键处理逐个翻。
const STEP_VH = 70;

/**
 * 一天五个时刻：区块被钉在视口里，滚动推进时刻，进度条跟着滚动填满。
 * 不自动播放，画面只随访客自己的滚动变化；点标签或用方向键可以直接跳到某个时刻。
 */
export function Day() {
  const { t } = useI18n();
  const day = t.home.day;
  const [idx, setIdx] = useState(0);
  const { open, picked, toggle } = useInquiry();
  const root = useRef<HTMLElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const geo = useRef({ top: 0, run: 1 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const remeasure = () => {
      const box = measure(el);
      geo.current = { top: box.top, run: Math.max(1, box.height - window.innerHeight) };
    };
    remeasure();
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    let last = -1;
    const off = onScroll((y) => {
      const { top, run } = geo.current;
      const p = Math.min(1, Math.max(0, (y - top) / run));
      const seg = Math.min(n - 0.0001, p * n);
      const i = Math.floor(seg);
      const f = seg - i;
      fills.current.forEach((fill, k) => {
        if (fill) fill.style.transform = `scaleX(${k < i ? 1 : k === i ? f.toFixed(3) : 0})`;
      });
      if (i !== last) {
        last = i;
        setIdx(i);
      }
    });
    return () => {
      off();
      ro.disconnect();
    };
  }, []);

  // 键盘翻页（PageDown、PageUp、空格）在钉住期间一次走一个时刻，走到头再交还给浏览器
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      const typing = t?.closest("input, textarea, select, [contenteditable]");
      const space = e.key === " ";
      if (typing || (space && t?.closest("button, a, summary"))) return;
      const down = e.key === "PageDown" || (space && !e.shiftKey);
      const up = e.key === "PageUp" || (space && e.shiftKey);
      if (!down && !up) return;
      if (document.documentElement.classList.contains("drawer-open") || document.querySelector("main")?.hasAttribute("inert")) return;
      const { top, run } = geo.current;
      const y = window.scrollY;
      const page = window.innerHeight * 0.875;
      const cur = y < top - 2 ? -1 : y > top + run + 2 ? n : Math.min(n - 1, Math.floor(((y - top) / run) * n));
      let to = -1;
      if (down && cur < n - 1 && y + page > top) to = cur + 1;
      if (up && cur > 0 && y - page < top + run) to = cur - 1;
      if (to < 0) return;
      e.preventDefault();
      go(to, 0.9);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(i: number, duration = 1.2) {
    const { top, run } = geo.current;
    const y = i === 0 ? top : top + ((i + 0.08) / n) * run;
    const l = getLenis();
    if (l) l.scrollTo(y, { duration });
    else window.scrollTo({ top: y });
  }

  // 不想一屏屏看完的访客，直接滚到区块之后
  function skip() {
    const after = document.querySelector<HTMLElement>("#assurance");
    const l = getLenis();
    if (after && l) l.scrollTo(after, { duration: 1.4 });
    else after?.scrollIntoView();
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const to =
      e.key === "ArrowRight" ? Math.min(n - 1, i + 1)
      : e.key === "ArrowLeft" ? Math.max(0, i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    tabs.current[to]?.focus();
    go(to);
  }

  return (
    <section
      className="day"
      id="day"
      ref={root}
      aria-label={day.label}
      data-tone="image"
      style={{ height: `${100 + n * STEP_VH}svh` }}
    >
      {/* 文字块放在画面主体的另一侧：多数时刻在左下，11:00 的海龟在左边，文字换到右下 */}
      <div className="day__pin" data-side={meta[idx].side}>
        <div className="day__stage">
          {meta.map((s, i) => (
            <div key={s.time} className={`day__slide ${i === idx ? "is-active" : ""}`} aria-hidden={i !== idx}>
              <Media src={img[s.img]} alt={t.img[s.img]} sizes="100vw" className="day__media" />
            </div>
          ))}
          <div className="day__shade" />
          <div className="day__shade-side day__shade-side--left" />
          <div className="day__shade-side day__shade-side--right" />
        </div>

        <p className="day__label" aria-hidden="true">
          {day.label}
        </p>
        <div className="day__tabs" role="tablist" aria-label={day.tablist}>
          {day.slides.map((s, i) => (
            <button
              key={meta[i].time}
              ref={(b) => {
                tabs.current[i] = b;
              }}
              role="tab"
              id={`day-tab-${i}`}
              aria-selected={i === idx}
              aria-controls={`day-panel-${i}`}
              tabIndex={i === idx ? 0 : -1}
              className={`day__tab ${i === idx ? "is-active" : ""}`}
              onClick={() => go(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="day__bar">
                <span
                  className="day__fill"
                  ref={(f) => {
                    fills.current[i] = f;
                  }}
                />
              </span>
              <span className="day__time">{meta[i].time}</span>
              <span className="day__tabname">{s.tab}</span>
            </button>
          ))}
        </div>

        <div className="day__copy" data-hdr-text>
          {day.slides.map((s, i) => (
            <div
              key={meta[i].time}
              id={`day-panel-${i}`}
              role="tabpanel"
              aria-labelledby={`day-tab-${i}`}
              className={`day__panel ${i === idx ? "is-active" : ""}`}
              hidden={i !== idx}
            >
              <h2 className="h-section day__title">{s.title}</h2>
              <p className="day__text">{s.text}</p>
              {/* 两种入口长得不一样：下划线文字只在原地加入或移出，描边按钮会打开询单 */}
              {(() => {
                const id = meta[i].interest;
                if (!id) {
                  return (
                    <button className="btn btn--ghost-light btn--sm day__open" onClick={() => open({ focus: "note", note: s.note })}>
                      {s.label}
                    </button>
                  );
                }
                const on = picked.includes(id);
                const name = t.inquiry.sipadan;
                return (
                  <button className={`day__act ${on ? "is-on" : ""}`} onClick={() => toggle(id)}>
                    {fmt(on ? day.added : day.add, { name })}
                  </button>
                );
              })()}
            </div>
          ))}
          <p className="day__hint">
            {idx < n - 1 && <span aria-hidden="true">{day.next}</span>}
            <button className="day__skip" onClick={skip}>
              {day.skip}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
