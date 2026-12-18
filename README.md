# MEILI 度假酒店 · 官网改版演示

MEILI 是马来西亚沙巴州仙本那的一家水上别墅酒店。这个仓库是它官网的改版演示，用来讨论改版方向，**不是酒店的正式网站**。

在线预览：<https://k-create-l.github.io/meili-demo/>

页面上有几处虚线批注"上线前由酒店补齐"或"待酒店核对"，标出还缺酒店资料、或者资料前后不一致的地方。地址后面加 `?public` 可以隐藏这些批注，适合给外人看。

## 看之前先知道

- **三种语言**：中文 `/zh/`、英文 `/en/`、马来文 `/ms/`。打开根地址会按上次选过的语言（访客同意保存偏好时才记）或浏览器语言自动跳转。英文和马来文是译稿，**还没请母语者审读**。
- **图片都是 AI 生成的示意图**，每张都标了"AI 生成示意"，图片说明也以"示意图"开头。正式上线前会换成实拍。
- **体验价格摘自酒店官网**（meilihotel.com/zh/offers，2026-12-18 查阅）。人民币按汇率粗估，以酒店报价为准。
- **酒店资料**（房型面积、设施、入住须知、交通）按酒店现网改写，页面上注明了出处；前后矛盾的地方标"待酒店核对"。工程方面的说法，比如太阳能、海水淡化、抗台风，标了"据酒店资料"，本站没有逐项核实。
- **不写房价**，也不放住客评价、奖项和媒体报道。房价由顾问在询单里报。
- **询单是演示版**：表单能填、能提交，但不会真的发出去。已填的内容只暂存在当前浏览器标签页里，提交后清空。
- **四个法律页是草稿**（隐私政策、Cookie 说明、使用条款、无障碍声明），页面顶部标了"草稿，待酒店确认"，上线前要由酒店和法律顾问确认。
- **本站不写 Cookie**，也不用统计和广告工具。只在浏览器里存几项设置（同意记录、语言偏好、询单草稿），首次访问会弹出说明和开关，详见各语言的 Cookie 说明页。谷歌地图要点了按钮才加载。
- **电脑和手机都适配了**，以 375 和 1440 两种宽度验收。

## 页面

每种语言一套，共 25 页：

| 页面 | 地址（以中文为例） | 内容 |
|---|---|---|
| 首页 | `/zh/` | 首屏、诗、住下来以后、一天怎么过、建造、体验价目、会籍与包岛、如何抵达、常问、收尾 |
| 住宿 | `/zh/rooms/` | 5 个房型。全景露台房可以询价；另外 4 个即将推出，只能留"开放时通知我" |
| 房型详情 | `/zh/rooms/<房型>/` | 面积、人数、床型、设施、入住须知 |
| 套餐 | `/zh/packages/` 及 4 个详情页 | 全景露台房的 4 个套餐，蜜月套餐待酒店公布 |
| 体验 | `/zh/experiences/` 及 5 个详情页 | 价格、时长、包含的项目，可加进询单 |
| 相册 | `/zh/gallery/` | 按类别筛选，点开看大图，支持键盘左右翻页、Esc 关闭 |
| 位置 | `/zh/location/` | 地址、从斗湖机场到岛上的路线、出发前准备、地图 |
| 联系 | `/zh/contact/` | 联系方式、询单入口、可搜索的常见问题 |
| 法律 | `/zh/privacy/`、`/zh/cookies/`、`/zh/terms/`、`/zh/accessibility/` | 草稿 |

另外还有 404 页、`sitemap.xml`、`robots.txt` 和分享用的预览图 `og.jpg`（同样标了 AI 生成示意）。

两个全站共用的部分：

- **询单抽屉**（`components/Inquiry.tsx`）：任何"开始定制""询问 X""加进询单"的按钮都会打开它或往里加内容。
- **页头、菜单、语言切换、开场动画和平滑滚动**（`components/Chrome.tsx`）；Cookie 横幅和偏好设置在 `components/Consent.tsx`。

## 改内容

- **文字**：`lib/dict/zh.ts` 是基准，`en.ts`、`ms.ts` 是译文，三份的结构必须一一对应。
- **房型、套餐、体验、相册的数据**（价格、面积、对应哪张图）在 `lib/data.ts`。
- **法律页**：`lib/legal/zh.ts`、`en.ts`、`ms.ts`。
- **构建时会核对三种语言**：条目缺了、数组长短不一、`{占位符}` 对不上、或者译文里混进中文，`npx next build` 直接失败，并列出是哪一条。临时调试可以设 `I18N_DRAFT=1` 跳过，正式构建不要设。也可以不构建，单独跑 `node ../qa/i18n-check.mjs`。
- `lib/content.ts` 是改版前的旧文案，已经不再引用。
- **图片**：放在 `media/web/`，由 `lib/images.ts` 统一引入。换成实拍的步骤：
  1. 把照片放进 `media/web/`；
  2. 在 `lib/images.ts` 里把对应的 `import` 指向新文件；
  3. 去掉这张图的"AI 生成示意"标签：一般图片是给 `<Media>` 传 `label={false}`，收尾大图和相册的标签单独写在 `components/Closing.tsx`、`components/Bits.tsx` 里；
  4. 把三份 `lib/dict/*.ts` 里这张图说明开头的"示意图：""Illustration:""Ilustrasi:"去掉。

## 本地运行

需要 Node.js 22 或更高。

```bash
npm ci
npm run dev                  # 开发模式，http://localhost:3100
npm run lint                 # 类型检查
npm run build && npm start   # 生产版本，http://localhost:3100
```

## 部署

推送到 `main` 分支后，GitHub Actions（`.github/workflows/pages.yml`）会把网站导出成静态文件，发布到 GitHub Pages。整个过程大约一两分钟。

想在本地试一下静态导出（输出到 `out-pages/`）：

```bash
GITHUB_PAGES=true PAGES_BASE_PATH=/meili-demo npx next build
```

在 Windows 的 Git Bash 里，`/meili-demo` 会被改写成 Windows 路径导致构建报错，改用 PowerShell：

```powershell
$env:GITHUB_PAGES='true'; $env:PAGES_BASE_PATH='/meili-demo'; npx next build
```

这个仓库用的是 SHA-256 格式。`actions/checkout` 拉不下这种仓库，所以工作流改成直接用 `git clone`。在本地克隆或新建仓库时也要注意这一点。

## 技术栈

- Next.js 16（App Router，静态导出）、React 19、TypeScript；
- Lenis：平滑滚动；
- 字体自托管：Source Serif 4 和 Noto Serif SC，通过 @fontsource 打包；
- 页面不加载任何外部资源：没有 CDN，没有统计脚本，也没有第三方字体。唯一的例外是位置页的谷歌地图，访客点了按钮才加载。

## 无障碍

- 目标是 WCAG 2.2 AA。验收脚本用 axe 检查全部页面，严重和致命两级问题为 0。
- 系统开了"减少动态效果"时，不播开场动画、不做视差，内容直接显示。
- 正文对比度不低于 4.5:1，功能性文字不小于 12px。
- 导航、询单抽屉、相册大图、常见问题和"一天怎么过"的切换都支持键盘操作，焦点有清楚的外框。
