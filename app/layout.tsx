import type { Metadata, Viewport } from "next";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/noto-serif-sc/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "MEILI 度假酒店｜仙本那，海上的家",
  description: "马来西亚沙巴州仙本那的海上度假酒店。水上私邸、诗巴丹潜水、海上餐桌与蓝眼泪，提交定制询单，由顾问安排行程与报价。",
};

export const viewport: Viewport = {
  themeColor: "#EEF1EF",
};

// 在首帧之前决定要不要播开场：同一会话只播一次，系统要求减少动态效果时不播。
const introScript = `(function(){var h=document.documentElement;h.classList.add('js');if(/[?&]public(=|&|$)/.test(location.search))h.classList.add('public');try{var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!sessionStorage.getItem('meili-intro')){h.classList.add('intro');sessionStorage.setItem('meili-intro','1');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
