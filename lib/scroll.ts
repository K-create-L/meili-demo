"use client";
import Lenis from "lenis";

type Listener = (y: number) => void;

let lenis: Lenis | null = null;
const listeners = new Set<Listener>();
let lastY = 0;

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initScroll() {
  if (lenis || typeof window === "undefined") return lenis;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: !reducedMotion(), autoRaf: true, anchors: { offset: 0 } });
  lenis.on("scroll", (l: Lenis) => {
    lastY = l.scroll;
    listeners.forEach((fn) => fn(lastY));
  });
  return lenis;
}

export function destroyScroll() {
  lenis?.destroy();
  lenis = null;
}

export function getLenis() {
  return lenis;
}

/** 订阅滚动位置。回调里只做计算和写样式，不要读布局。 */
export function onScroll(fn: Listener) {
  listeners.add(fn);
  fn(typeof window === "undefined" ? 0 : window.scrollY);
  return () => {
    listeners.delete(fn);
  };
}

/** 跳到页内锚点，并写进浏览器历史，后退能回到原来的位置。 */
export function scrollToHash(hash: string) {
  const el = document.querySelector(hash);
  if (!el) return;
  history.pushState(null, "", hash);
  if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.4 });
  else el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
}

/** 元素相对文档顶部的位置，只在尺寸变化时量一次。 */
export function measure(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
}

// 程序自己调用 history.back()（比如关掉询单抽屉）时，紧接着的那次 popstate 不该再触发滚动或开关抽屉。
let ignorePopUntil = 0;
export function ignoreNextPop() {
  ignorePopUntil = performance.now() + 600;
}
export function popIgnored() {
  return performance.now() < ignorePopUntil;
}
