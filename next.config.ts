import type { NextConfig } from "next";

// GITHUB_PAGES=true 时（GitHub Actions 里）导出成纯静态站：挂在 /<仓库名>/ 子路径下，
// 图片不经服务器优化（静态托管没有图片服务），输出到单独的目录，不碰本地 next start 用的 .next。
// 两种模式都用带斜杠的地址（/zh/rooms/）：静态导出时生成 zh/rooms/index.html，GitHub Pages 才能按目录找到页面。
const pages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.PAGES_BASE_PATH ?? "";

const shared: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  // 三种语言各有一个根布局（app/[lang]/layout.tsx），根地址 / 另有一个；没有单一的布局能包住 404，所以用全局 404 页
  experimental: { globalNotFound: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

const nextConfig: NextConfig = pages
  ? {
      ...shared,
      output: "export",
      basePath,
      distDir: "out-pages",
      images: { unoptimized: true },
    }
  : {
      ...shared,
      images: {
        formats: ["image/avif", "image/webp"],
        qualities: [75, 82],
        deviceSizes: [640, 960, 1280, 1440, 1920, 2560],
      },
    };

export default nextConfig;
