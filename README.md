# MEILI 仙本那 · 官网首页演示（电脑版）

这是 MEILI 度假酒店官网首页的设计演示，不是酒店的正式网站。

- 页面上的所有照片都是 AI 生成的示意图，每张都标了"AI 生成示意"，正式上线前会换成实拍。
- 体验包价格摘自酒店官网（2026 年 12 月），人民币是按汇率粗估的，都以酒店报价为准。
- 询单是演示版，提交后不会真的发出。
- 目前只做了电脑版（1440×900 为基准），手机版还没有适配。

## 本地运行

```bash
npm ci
npm run dev        # http://localhost:3100
```

## 部署

推到 `main` 分支后，GitHub Actions 会用静态导出（`GITHUB_PAGES=true`）构建，并发布到 GitHub Pages。

技术栈：Next.js 16（App Router）、React 19、TypeScript、Lenis；字体自托管（Source Serif 4、Noto Serif SC），不加载任何外部资源。
