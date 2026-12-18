"use client";
import { Fragment, useEffect, useMemo, useRef } from "react";
import { useI18n } from "./I18n";
import { measure, onScroll, reducedMotion } from "@/lib/scroll";

type Glyph = { ch: string; brand: boolean };

function split(text: string, brand: string[]): Glyph[] {
  const out: Glyph[] = [];
  let i = 0;
  while (i < text.length) {
    const hit = brand.find((b) => text.startsWith(b, i));
    if (hit) {
      for (const ch of hit) out.push({ ch, brand: true });
      i += hit.length;
    } else {
      out.push({ ch: text[i], brand: false });
      i += 1;
    }
  }
  return out;
}

/** 品牌长文（现为一段分行的诗）：每个字单独一层，随滚动从淡到实逐字亮起；品牌词亮成潟湖青。文案里的换行符渲染成换行，不参与点亮。 */
export function Editorial() {
  const { t } = useI18n();
  const editorial = t.home.editorial;
  const root = useRef<HTMLDivElement>(null);
  const paras = useMemo(() => editorial.paragraphs.map((p) => split(p, editorial.brand)), [editorial]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".lit"));
    if (reducedMotion()) {
      chars.forEach((c) => c.classList.add("on"));
      return;
    }
    let box = measure(el);
    let vh = window.innerHeight;
    let lit = 0;
    const ro = new ResizeObserver(() => {
      box = measure(el);
      vh = window.innerHeight;
    });
    ro.observe(document.body);
    const off = onScroll((y) => {
      // 段落顶部到视口 80% 处开始亮，底部到视口 70% 处全亮：诗约 450px 高，全亮时整首都在页头下方，能一眼看完
      const start = box.top - vh * 0.8;
      const end = box.top + box.height - vh * 0.7;
      const p = Math.min(1, Math.max(0, (y - start) / (end - start)));
      const n = Math.round(p * chars.length);
      if (n > lit) for (let i = lit; i < n; i++) chars[i].classList.add("on");
      else if (n < lit) for (let i = n; i < lit; i++) chars[i].classList.remove("on");
      lit = n;
    });
    return () => {
      off();
      ro.disconnect();
    };
  }, []);

  return (
    <section className="editorial" aria-labelledby="ed-h">
      {/* 长文本身就是开场，标题只给读屏（第四轮评审 F24：可见的小灰字像眉标，层级也倒过来了） */}
      <h2 id="ed-h" className="sr-only">
        {editorial.heading}
      </h2>
      <div className="editorial__body editorial__body--poem" ref={root}>
        {paras.map((glyphs, pi) => (
          <p key={pi} className="editorial__p">
            <span className="sr-only">{editorial.paragraphs[pi]}</span>
            <span aria-hidden="true">
              {glyphs.map((g, i) => (
                <Fragment key={i}>
                  {g.ch === "\n" ? <br /> : <span className={`lit${g.brand ? " lit--brand" : ""}`}>{g.ch}</span>}
                </Fragment>
              ))}
            </span>
          </p>
        ))}
        {editorial.note && <p className="note editorial__note">{editorial.note}</p>}
      </div>
    </section>
  );
}
