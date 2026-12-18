// 不分语言的事实：房型、套餐、体验的编号、状态、面积、价格和配图。各语言的文字在 lib/dict/ 里按同样的编号对应。
// 来源：meilihotel.com 预览站（酒店自己的资料），2026-12-18 抓取；凡是对方页面上缺的、互相矛盾的，都不在这里填数，交给页面上的"待酒店确认"。
import type { ImgKey } from "./images";

export type Status = "open" | "soon";

export const roomSlugs = ["panorama-terrace-room", "loft-duplex-room", "one-bedroom-suite", "family-suite-islet", "vip-suite-islet"] as const;
export type RoomSlug = (typeof roomSlugs)[number];

/** 面积（平方米、平方英尺）和最多入住成人数据酒店现网的房型详情页；只有全景露台房眼下开放预订，另外四种标"即将推出"。 */
export const rooms: { slug: RoomSlug; status: Status; m2: number; sqft: number; adults: number; img?: ImgKey }[] = [
  { slug: "panorama-terrace-room", status: "open", m2: 120, sqft: 1290, adults: 2, img: "room" },
  { slug: "loft-duplex-room", status: "soon", m2: 120, sqft: 1290, adults: 2 },
  { slug: "one-bedroom-suite", status: "soon", m2: 130, sqft: 1400, adults: 2 },
  { slug: "family-suite-islet", status: "soon", m2: 240, sqft: 2580, adults: 4 },
  { slug: "vip-suite-islet", status: "soon", m2: 360, sqft: 3875, adults: 4 },
];

export const packageSlugs = ["signature", "sipadan-diving", "extended-stay", "honeymoon"] as const;
export type PackageSlug = (typeof packageSlugs)[number];

/** 四个客房套餐都住全景露台房。蜜月套餐在酒店现网只有一个英文标题、没有内容，所以标"内容待公布"，不能询价以外的操作。 */
export const packages: { slug: PackageSlug; room: RoomSlug; minNights?: number; ready: boolean; img: ImgKey }[] = [
  { slug: "signature", room: "panorama-terrace-room", ready: true, img: "stayDine" },
  { slug: "sipadan-diving", room: "panorama-terrace-room", ready: true, img: "day1100" },
  { slug: "extended-stay", room: "panorama-terrace-room", minNights: 5, ready: true, img: "pkgSpa" },
  { slug: "honeymoon", room: "panorama-terrace-room", ready: false, img: "night" },
];

export const experienceSlugs = ["reef-dive-snorkel", "sunset-speedboat", "mabul-day-trip", "aromatherapy-spa", "kapalai-day-trip"] as const;
export type ExperienceSlug = (typeof experienceSlugs)[number];
export type PriceUnit = "personFrom" | "boatFrom" | "personDay";

/** 价格是酒店现网 /zh/offers 的马币标价（2026-12-18 查询）；人民币按 RM_TO_CNY 粗估。 */
export const experiences: { slug: ExperienceSlug; rm: number; unit: PriceUnit; status: Status; img: ImgKey }[] = [
  { slug: "reef-dive-snorkel", rm: 380, unit: "personFrom", status: "open", img: "pkgReef" },
  { slug: "sunset-speedboat", rm: 600, unit: "boatFrom", status: "open", img: "pkgBoat" },
  { slug: "mabul-day-trip", rm: 150, unit: "personFrom", status: "open", img: "pkgMabul" },
  { slug: "aromatherapy-spa", rm: 380, unit: "personFrom", status: "soon", img: "pkgSpa" },
  { slug: "kapalai-day-trip", rm: 380, unit: "personDay", status: "open", img: "pkgKapalai" },
];

/** Wise 中间价，2026-12-16 查询。 */
export const RM_TO_CNY = 1.605;
export const PRICES_CHECKED = "2026-12-18";

/** 人民币粗估：取整到十元。 */
export const cnyOf = (rm: number) => Math.round((rm * RM_TO_CNY) / 10) * 10;

/** 询单里"想要的体验"的编号：房型、套餐、体验各带前缀，诗巴丹潜水单独一项。换语言时选过的项目不丢。 */
export type InterestId = `room:${RoomSlug}` | `pkg:${PackageSlug}` | `exp:${ExperienceSlug}` | "sipadan";
export const interestIds: InterestId[] = [
  "room:panorama-terrace-room",
  "sipadan",
  ...packages.filter((p) => p.ready).map((p) => `pkg:${p.slug}` as InterestId),
  ...experiences.map((e) => `exp:${e.slug}` as InterestId),
];

/** 相册：分类和每张图所属的分类。图片说明用 dict.img 里同名的那一条。 */
export const galleryCats = ["resort", "sea", "dining", "moments"] as const;
export type GalleryCat = (typeof galleryCats)[number];
export const gallery: { img: ImgKey; cat: GalleryCat }[] = [
  { img: "hero", cat: "resort" },
  { img: "stayVilla", cat: "resort" },
  { img: "room", cat: "resort" },
  { img: "assure", cat: "resort" },
  { img: "hall", cat: "resort" },
  { img: "memberNight", cat: "resort" },
  { img: "night", cat: "resort" },
  { img: "stayDive", cat: "sea" },
  { img: "day1100", cat: "sea" },
  { img: "pkgReef", cat: "sea" },
  { img: "day1530", cat: "sea" },
  { img: "pkgMabul", cat: "sea" },
  { img: "pkgKapalai", cat: "sea" },
  { img: "pkgBoat", cat: "sea" },
  { img: "stayDine", cat: "dining" },
  { img: "day1730", cat: "dining" },
  { img: "day0900", cat: "moments" },
  { img: "day2100", cat: "moments" },
  { img: "pkgSpa", cat: "moments" },
];

/** 地图：酒店现网"位置"页给的 Google 地图条目。 */
export const mapsUrl = "https://www.google.com/maps/place/SIPADAN+MEILI/data=!4m2!3m1!1s0x32154fcc7ca9e305:0x22f4741d86d21f2e";
export const mapsEmbed = "https://www.google.com/maps?q=SIPADAN%20MEILI%2C%20Semporna%2C%20Sabah&output=embed";
export const postalAddress = { locality: "Semporna", region: "Sabah", postalCode: "91300", country: "MY" };

/** 子页面：导航、页脚、站点地图都从这里取。 */
export const pageKeys = ["rooms", "packages", "experiences", "gallery", "location", "contact"] as const;
export type PageKey = (typeof pageKeys)[number];
export const legalKeys = ["privacy", "cookies", "terms", "accessibility"] as const;
export type LegalKey = (typeof legalKeys)[number];
