"use client";
import { useEffect, useRef } from "react";
import { useI18n } from "./I18n";
import { img } from "@/lib/images";
import { onScroll, reducedMotion } from "@/lib/scroll";
import { Media } from "./Media";
import { InquiryBar } from "./Inquiry";

/** 首屏：全幅影像。往下滚第一屏时，影像收缩成内嵌画框，文字上移淡出。只改 transform 和 opacity。 */
export function Hero() {
  const { t } = useI18n();
  const hero = t.home.hero;
  const frame = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    let vh = window.innerHeight;
    const onR = () => (vh = window.innerHeight);
    window.addEventListener("resize", onR);
    const off = onScroll((y) => {
      const p = Math.min(1, Math.max(0, y / (vh * 0.9)));
      if (frame.current) frame.current.style.transform = `translate3d(0, ${p * vh * 0.06}px, 0) scale(${1 - 0.14 * p})`;
      if (copy.current) {
        // 文字和询单条在图片收缩的前三分之一里就淡完（第四轮评审 F17），淡完后连点击和 Tab 一起关掉，
        // 免得看不见的询单条还挡在图片上被误点（F3）
        const o = Math.max(0, 1 - p * 3);
        copy.current.style.opacity = String(o);
        copy.current.style.transform = `translate3d(0, ${-p * 80}px, 0)`;
        copy.current.style.visibility = o < 0.05 ? "hidden" : "";
      }
    });
    return () => {
      off();
      window.removeEventListener("resize", onR);
    };
  }, []);

  return (
    <section className="hero" id="top" aria-label={hero.label}>
      <div className="hero__frame" ref={frame}>
        <Media src={img.hero} alt={t.img.hero} sizes="100vw" priority className="hero__media" />
        <div className="hero__shade" />
        <div className="hero__scrim" />
      </div>
      <div className="hero__copy" ref={copy}>
        <h1 className="hero__title">{hero.title}</h1>
        <p className="hero__sub">{hero.sub}</p>
        <InquiryBar />
      </div>
    </section>
  );
}
