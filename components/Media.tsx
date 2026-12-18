"use client";
import Image, { type StaticImageData } from "next/image";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useI18n } from "./I18n";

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
  const { t } = useI18n();
  return (
    <div className={`media ${className ?? ""}`}>
      <Image src={src} alt={alt} sizes={sizes} priority={priority} placeholder="blur" quality={82} className="media__img" />
      {label && <span className="ai-label">{t.ui.ai}</span>}
    </div>
  );
}

/** 一个观察器负责全页的 [data-reveal]：进入视口加 .is-in，只播一次。换页后重新找一遍。 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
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
  }, [pathname]);
  return null;
}
