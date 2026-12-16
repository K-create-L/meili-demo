import type { NextConfig } from "next";

// GITHUB_PAGES=true 时（GitHub Actions 里）导出成纯静态站：挂在 /<仓库名>/ 子路径下，
// 图片不经服务器优化（静态托管没有图片服务），输出到单独的目录，不碰本地 next start 用的 .next。
const pages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = pages
  ? {
      output: "export",
      basePath,
      distDir: "out-pages",
      images: { unoptimized: true },
      poweredByHeader: false,
    }
  : {
      images: {
        formats: ["image/avif", "image/webp"],
        qualities: [75, 82],
        deviceSizes: [640, 960, 1280, 1440, 1920, 2560],
      },
      poweredByHeader: false,
    };

export default nextConfig;
