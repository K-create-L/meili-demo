"use client";
import { useEffect, useRef, useState } from "react";
import { initScroll, onScroll, getLenis, destroyScroll, popIgnored } from "@/lib/scroll";
import { nav } from "@/lib/content";
import { useInquiry } from "./Inquiry";
import { IconClose, IconMenu } from "./Icons";

/** 启动 Lenis，并把 .js 标记交给 CSS（无 JS 时所有内容默认可见）。 */
export function SmoothScroll() {
  useEffect(() => {
    initScroll();
    return () => destroyScroll();
  }, []);
  return null;
}

/** 开场：夜海底上一粒蓝眼泪光点呼吸，然后幕布上卷。是否播放由 <head> 里的内联脚本决定；点一下、按任意键或滚动就跳过。 */
export function Loader() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro")) return;
    const finish = () => {
      html.classList.add("intro-done");
      html.classList.remove("intro");
      cleanup();
    };
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const cleanup = () => {
      window.clearTimeout(id);
      evs.forEach((ev) => window.removeEventListener(ev, finish));
    };
    const id = window.setTimeout(() => {
      html.classList.add("intro-done");
      cleanup();
    }, 1700);
    evs.forEach((ev) => window.addEventListener(ev, finish, { passive: true }));
    return cleanup;
  }, []);
  return (
    <div className="loader" aria-hidden="true">
      <span className="loader__dot" />
    </div>
  );
}

type Box = { top: number; bottom: number };

/** 跳到某个章节：写进浏览器历史（后退能回来），再用 Lenis 平滑滚过去。 */
function scrollToTarget(href: string, push: boolean) {
  const el = href === "#top" || !href ? document.body : document.querySelector<HTMLElement>(href);
  if (!el) return;
  if (push) history.pushState(null, "", href === "#top" ? location.pathname + location.search : href);
  const l = getLenis();
  if (l) l.scrollTo(href === "#top" || !href ? 0 : el, { duration: 1.6 });
  else el.scrollIntoView();
}

export function Header() {
  const { open, picked } = useInquiry();
  const headerRef = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);
  const [dark, setDark] = useState<"" | "dark" | "image">("");
  const [current, setCurrent] = useState("");
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let vh = window.innerHeight;
    let darks: (Box & { tone: "dark" | "image"; texts: HTMLElement[] })[] = [];
    let secs: (Box & { href: string })[] = [];
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
    };
    let hh = 88;
    const remeasure = () => {
      vh = window.innerHeight;
      hh = headerRef.current?.offsetHeight ?? 88;
      darks = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]")).map((el) => ({
        ...box(el),
        tone: el.dataset.tone === "image" ? "image" : "dark",
        texts: Array.from(el.querySelectorAll<HTMLElement>("[data-hdr-text]")),
      }));
      secs = nav
        .map((n) => {
          const el = document.querySelector(n.href);
          return el ? { ...box(el), href: n.href } : null;
        })
        .filter((x): x is Box & { href: string } => !!x);
    };
    remeasure();
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    const off = onScroll((y) => {
      // 整条页头都压在全幅影像上时才透明、都压在深色区块上时才用夜海色实底；
      // 只要有一部分已经压到浅色正文上，就换成浅色实底，避免透明页头盖住正文。
      const under = darks.find((b) => y >= b.top - 1 && y + hh <= b.bottom);
      // 影像区块里的文字块一碰到页头的高度，就换成夜海色实底，标题不会和导航、字标叠在一起（第四轮评审 F4）
      const textUnder =
        under?.tone === "image" &&
        under.texts.some((t) => {
          const r = t.getBoundingClientRect();
          return r.top < hh && r.bottom > 0;
        });
      setDark(under ? (textUnder ? "dark" : under.tone) : "");
      setSolid(y > 40);
      const probe = y + vh * 0.4;
      const hit = secs.find((s) => probe >= s.top && probe < s.bottom);
      setCurrent(hit ? hit.href : "");
    });
    // 浏览器后退或前进时，滚回地址里的章节
    const onPop = () => {
      // 询单抽屉的开关自己处理历史；抽屉开着时按后退只关抽屉，背后页面不动
      if (popIgnored() || location.hash === "#inquiry" || document.documentElement.classList.contains("drawer-open")) return;
      scrollToTarget(location.hash || "#top", false);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      off();
      ro.disconnect();
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    const l = getLenis();
    if (menu) l?.stop();
    else l?.start();
    // 菜单盖住页面时，底下的内容不能被 Tab 到
    document.querySelector("main")?.toggleAttribute("inert", menu);
    document.querySelector("footer")?.toggleAttribute("inert", menu);
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menu]);

  function closeMenu() {
    setMenu(false);
    menuBtn.current?.focus();
  }

  function go(href: string) {
    setMenu(false);
    window.setTimeout(() => scrollToTarget(href, true), 60);
  }

  const tone = menu ? "is-menu" : dark ? `is-${dark}` : solid ? "is-solid" : "";

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const m = document.getElementById("main");
          m?.focus({ preventScroll: true });
          getLenis()?.scrollTo(m ?? 0, { immediate: true });
        }}
      >
        跳到主要内容
      </a>
      <header className={`site-header ${tone}`} ref={headerRef}>
        <div className="site-header__left">
          <button
            ref={menuBtn}
            className="site-header__menu"
            onClick={() => (menu ? closeMenu() : setMenu(true))}
            aria-expanded={menu}
            aria-controls="site-menu"
          >
            {menu ? <IconClose /> : <IconMenu />}
            <span>{menu ? "关闭" : "菜单"}</span>
          </button>
          <nav className="site-header__nav" aria-label="首页章节" hidden={menu}>
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={current === n.href ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.href);
                }}
              >
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <a className="wordmark" href="#top" onClick={(e) => { e.preventDefault(); go("#top"); }} aria-label="MEILI，回到页首">
          MEILI
        </a>
        <div className="site-header__right">
          <button className="btn btn--primary btn--sm" onClick={() => open()}>
            开始定制
            {picked.length > 0 && <span className="site-header__count">（已选 {picked.length} 项）</span>}
          </button>
        </div>
      </header>

      <div id="site-menu" className={`menu ${menu ? "is-open" : ""}`} inert={!menu} aria-hidden={!menu}>
        <nav className="menu__nav" aria-label="首页章节（菜单）">
          {nav.map((n, i) => (
            <a
              key={n.href}
              href={n.href}
              style={{ ["--i" as string]: i }}
              onClick={(e) => {
                e.preventDefault();
                go(n.href);
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="menu__aside">
          <p>马来西亚沙巴州仙本那，婆罗洲东岸的海上。</p>
          <p className="menu__small">斗湖机场落地，乘车到仙本那码头，再坐快艇登岛。日期、人数和想做的事写进询单，顾问会回复行程建议和报价。</p>
          <button
            className="btn btn--light"
            onClick={() => {
              setMenu(false);
              open();
            }}
          >
            开始定制
          </button>
        </div>
      </div>
    </>
  );
}
