import type { Metadata } from "next";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/noto-serif-sc/index.css";
import "./globals.css";
import { getDict } from "@/lib/dict";
import { basePath, href, htmlLang, locales, type Locale } from "@/lib/i18n";

// 全站只有一个 404 页（静态托管只认根目录的 404.html），所以三种语言都写上：
// 不开 JS 时三段都显示；开了 JS，按地址里的语言前缀只留一段，前缀认不出来就按浏览器语言。
export const metadata: Metadata = {
  title: "404 · MEILI",
  robots: { index: false },
};

const pick = `(function(){var p=location.pathname.slice(${JSON.stringify(basePath)}.length).split('/')[1];var n=((navigator.language||'')+'').toLowerCase();var l=/^(zh|en|ms)$/.test(p)?p:n.indexOf('zh')===0?'zh':n.indexOf('ms')===0?'ms':'en';var d=document.documentElement;d.setAttribute('data-nf',l);d.lang=l==='zh'?'zh-CN':l;})();`;

const links: { key: "rooms" | "experiences" | "contact" }[] = [{ key: "rooms" }, { key: "experiences" }, { key: "contact" }];

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: pick }} />
      </head>
      <body className="nf-body">
        <main className="nf">
          <a className="nf__mark" href={`${basePath}/`}>
            MEILI
          </a>
          {locales.map((l: Locale) => {
            const t = getDict(l);
            return (
              <section key={l} className="nf__lang" data-lang={l} lang={htmlLang[l]}>
                <p className="nf__code">404</p>
                <h1 className="nf__title">{t.notFound.title}</h1>
                <p className="nf__text">{t.notFound.text}</p>
                <p>
                  <a className="btn btn--primary" href={`${basePath}${href(l)}`}>
                    {t.notFound.home}
                  </a>
                </p>
                <p className="nf__also">{t.notFound.also}</p>
                <ul className="nf__links">
                  {links.map(({ key }) => (
                    <li key={key}>
                      <a href={`${basePath}${href(l, `/${key}`)}`}>{t.nav.pages[key]}</a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
