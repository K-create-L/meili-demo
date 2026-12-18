import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/noto-serif-sc/index.css";
import "../globals.css";
import { getDict } from "@/lib/dict";
import { basePath, htmlLang, isLocale, locales, siteUrl } from "@/lib/i18n";
import { I18nProvider } from "@/components/I18n";
import { InquiryProvider } from "@/components/Inquiry";
import { Header, SmoothScroll } from "@/components/Chrome";
import { Footer } from "@/components/Closing";
import { RevealObserver } from "@/components/Media";
import { ConsentBanner } from "@/components/Consent";

// 三种语言各生成一套静态页；不在列表里的语言前缀一律 404
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`),
    applicationName: t.meta.siteName,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#EEF1EF",
  width: "device-width",
  initialScale: 1,
};

// 在首帧之前决定要不要播开场：只在首页、同一会话只播一次、系统要求减少动态效果时不播。
// 记"已播过"的标记属于必要存储（关掉标签页就清除，不含个人信息），见 Cookie 说明。
const introScript = (base: string) =>
  `(function(){var h=document.documentElement;h.classList.add('js');if(/[?&]public(=|&|$)/.test(location.search))h.classList.add('public');var home=new RegExp('^${base}/(zh|en|ms)/?$').test(location.pathname);if(!home)return;try{var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!sessionStorage.getItem('meili-intro')){h.classList.add('intro');sessionStorage.setItem('meili-intro','1');}}catch(e){}})();`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={htmlLang[lang]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript(basePath) }} />
      </head>
      <body>
        <I18nProvider t={t} lang={lang}>
          <InquiryProvider>
            <SmoothScroll />
            <Header />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <RevealObserver />
            <ConsentBanner />
          </InquiryProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
