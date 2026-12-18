"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { initScroll, onScroll, getLenis, destroyScroll, popIgnored, scrollToHash } from "@/lib/scroll";
import { pageKeys } from "@/lib/data";
import { basePath, href, localeName, localeShort, locales, type Locale } from "@/lib/i18n";
import { KEY_LANG, prefsAllowed } from "@/lib/consent";
import { fmt } from "@/lib/i18n";
import { useInquiry } from "./Inquiry";
import { useI18n } from "./I18n";
import { IconClose, IconMenu } from "./Icons";

/** 地址里语言后面的那一段，比如 /zh/rooms/ → /rooms/。 */
export function restOf(pathname: string) {
  const m = pathname.match(/^\/(zh|en|ms)(\/.*)?$/);
  return m ? m[2] || "/" : "/";
}
const isHomePath = (pathname: string) => restOf(pathname) === "/";

/** 启动 Lenis；换页时回到页首（带锚点的除外）。 */
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    initScroll();
    return () => destroyScroll();
  }, []);
  useEffect(() => {
    if (!location.hash || location.hash === "#inquiry") getLenis()?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);
  return null;
}

/** 开场：夜海底上一粒蓝眼泪光点呼吸，然后幕布上卷。只在首页；是否播放由 <head> 里的内联脚本决定；点一下、按任意键或滚动就跳过。 */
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

/** 跳到首页的某个章节：写进浏览器历史（后退能回来），再用 Lenis 平滑滚过去。 */
function scrollToTarget(target: string, push: boolean) {
  const el = target === "#top" || !target ? document.body : document.querySelector<HTMLElement>(target);
  if (!el) return;
  if (push) history.pushState(null, "", target === "#top" ? location.pathname + location.search : target);
  const l = getLenis();
  if (l) l.scrollTo(target === "#top" || !target ? 0 : el, { duration: 1.6 });
  else el.scrollIntoView();
}

/** 切换语言：停在同一页；找出视口顶部所在的那一段，带着它的锚点过去。同意了偏好存储时记住这个语言。 */
function switchTo(to: Locale, pathname: string) {
  const ids = Array.from(document.querySelectorAll<HTMLElement>("main [id]")).filter((el) => el.id !== "main" && !el.closest("[hidden]"));
  let anchor = "";
  for (const el of ids) if (el.getBoundingClientRect().top <= 140) anchor = el.id;
  if (prefsAllowed()) {
    try {
      localStorage.setItem(KEY_LANG, to);
    } catch {}
  }
  const rest = restOf(pathname);
  location.href = `${basePath}${href(to, rest)}${anchor && window.scrollY > 40 ? `#${anchor}` : ""}`;
}

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  return (
    <ul className={`langs ${className}`} aria-label={t.ui.lang}>
      {locales.map((l) => (
        <li key={l}>
          <a
            href={`${basePath}${href(l, restOf(pathname))}`}
            hrefLang={l === "zh" ? "zh-CN" : l}
            lang={l === "zh" ? "zh-CN" : l}
            aria-current={l === lang ? "true" : undefined}
            // 可访问名称以看得见的缩写开头（WCAG 2.5.3），再补全称；当前语言由 aria-current 告知
            aria-label={`${localeShort[l]} ${localeName[l]}`}
            onClick={(e) => {
              if (l === lang) return e.preventDefault();
              e.preventDefault();
              switchTo(l, pathname);
            }}
          >
            {localeShort[l]}
          </a>
        </li>
      ))}
    </ul>
  );
}

type Box = { top: number; bottom: number };

export function Header() {
  const { open, picked } = useInquiry();
  const { t, lang } = useI18n();
  const pathname = usePathname();
  const home = isHomePath(pathname);
  const rest = restOf(pathname);
  const headerRef = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);
  const [dark, setDark] = useState<"" | "dark" | "image">("");
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let darks: (Box & { tone: "dark" | "image"; texts: HTMLElement[] })[] = [];
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
    };
    let hh = 88;
    const remeasure = () => {
      hh = headerRef.current?.offsetHeight ?? 88;
      darks = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]")).map((el) => ({
        ...box(el),
        tone: el.dataset.tone === "image" ? "image" : "dark",
        texts: Array.from(el.querySelectorAll<HTMLElement>("[data-hdr-text]")),
      }));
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
        under.texts.some((el) => {
          const r = el.getBoundingClientRect();
          return r.top < hh && r.bottom > 0;
        });
      setDark(under ? (textUnder ? "dark" : under.tone) : "");
      setSolid(y > 40);
    });
    // 浏览器后退或前进时，首页滚回地址里的章节
    const onPop = () => {
      // 询单抽屉的开关自己处理历史；抽屉开着时按后退只关抽屉，背后页面不动
      if (!isHomePath(location.pathname.slice(basePath.length)) || popIgnored() || location.hash === "#inquiry" || document.documentElement.classList.contains("drawer-open")) return;
      scrollToTarget(location.hash || "#top", false);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      off();
      ro.disconnect();
      window.removeEventListener("popstate", onPop);
    };
  }, [pathname]);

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

  // 换页后关掉菜单
  useEffect(() => setMenu(false), [pathname]);

  function closeMenu() {
    setMenu(false);
    menuBtn.current?.focus();
  }

  function go(target: string) {
    setMenu(false);
    window.setTimeout(() => scrollToTarget(target, true), 60);
  }

  const tone = menu ? "is-menu" : dark ? `is-${dark}` : solid || !home ? "is-solid" : "";
  const current = (k: string) => rest === `/${k}/` || rest.startsWith(`/${k}/`);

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
        {t.ui.skip}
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
            <span>{menu ? t.ui.close : t.ui.menu}</span>
          </button>
          <nav className="site-header__nav" aria-label={t.nav.label} hidden={menu}>
            {pageKeys.map((k) => (
              <Link key={k} href={href(lang, `/${k}`)} aria-current={current(k) ? "page" : undefined}>
                {t.nav.pages[k]}
              </Link>
            ))}
          </nav>
        </div>
        {home ? (
          <a
            className="wordmark"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              go("#top");
            }}
            aria-label={t.ui.homeLabel}
          >
            MEILI
          </a>
        ) : (
          <Link className="wordmark" href={href(lang)} aria-label={t.ui.homeLabel}>
            MEILI
          </Link>
        )}
        <div className="site-header__right">
          <LangSwitch className="site-header__langs" />
          {/* 手机上只显示短词（不挡住中间的 MEILI），完整说法留给读屏；已选数量在手机上变成小圆标 */}
          <button className="btn btn--primary btn--sm site-header__start" onClick={() => open()}>
            <span className="site-header__full">{t.ui.start}</span>
            <span className="site-header__short" aria-hidden="true">
              {t.ui.startShort}
            </span>
            {picked.length > 0 && (
              <>
                <span className="site-header__count">{fmt(t.ui.count, { n: picked.length })}</span>
                <span className="site-header__badge" aria-hidden="true">
                  {picked.length}
                </span>
              </>
            )}
          </button>
        </div>
      </header>

      <div id="site-menu" className={`menu ${menu ? "is-open" : ""}`} inert={!menu} aria-hidden={!menu} data-lenis-prevent>
        <div className="menu__navs">
          <nav className="menu__nav" aria-label={t.nav.pagesLabel}>
            <Link href={href(lang)} style={{ ["--i" as string]: 0 }} aria-current={home ? "page" : undefined} onClick={() => setMenu(false)}>
              {t.ui.home}
            </Link>
            {pageKeys.map((k, i) => (
              <Link key={k} href={href(lang, `/${k}`)} style={{ ["--i" as string]: i + 1 }} aria-current={current(k) ? "page" : undefined} onClick={() => setMenu(false)}>
                {t.nav.pages[k]}
              </Link>
            ))}
          </nav>
          {home && (
            <nav className="menu__chapters" aria-label={t.nav.chaptersLabel}>
              <p className="menu__label" aria-hidden="true">
                {t.nav.chaptersLabel}
              </p>
              {t.nav.chapters.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.href);
                  }}
                >
                  {n.label}
                </a>
              ))}
            </nav>
          )}
        </div>
        <div className="menu__aside">
          <LangSwitch className="menu__langs" />
          <p>{t.nav.place}</p>
          <p className="menu__small">{t.nav.priceNote}</p>
          <button
            className="btn btn--light"
            onClick={() => {
              setMenu(false);
              open();
            }}
          >
            {t.ui.start}
          </button>
        </div>
      </div>
    </>
  );
}

/** 首页内的锚点用平滑滚动；别的页面上指向首页锚点的链接照常跳转。 */
export function HomeAnchor({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) {
  const { lang } = useI18n();
  const pathname = usePathname();
  const onHome = isHomePath(pathname);
  if (onHome)
    return (
      <a
        className={className}
        href={to}
        onClick={(e) => {
          e.preventDefault();
          scrollToHash(to);
        }}
      >
        {children}
      </a>
    );
  return (
    <Link className={className} href={href(lang, `/${to}`)}>
      {children}
    </Link>
  );
}

