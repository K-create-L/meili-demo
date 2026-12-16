"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect } from "react";

/** 所有 AI 生成影像都经过这里，右下角固定标"AI 生成示意"。 */
export function Media({
  src,
  alt,
  sizes,
  priority,
  className,
  label = true,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  label?: boolean;
}) {
  return (
    <div className={`media ${className ?? ""}`}>
      <Image src={src} alt={alt} sizes={sizes} priority={priority} placeholder="blur" quality={82} className="media__img" />
      {label && <span className="ai-label">AI 生成示意</span>}
    </div>
  );
}

/** 一个观察器负责全页的 [data-reveal]：进入视口加 .is-in，只播一次。 */
export function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
