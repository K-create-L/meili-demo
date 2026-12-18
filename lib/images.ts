// 全部图片的引入，按编号取用；图片说明在 lib/dict/ 的 img 里，同一个编号。
// 第二轮评审（2026-12-16）换掉了首屏、09:00、15:30、21:00 的图：尖顶水屋加弧形栈道的构图全页只留收尾一处。
// 第五轮修复（2026-12-16）：黄昏、烛灯、甲板的画面只留 17:30 一处；新增房间图，会籍换成夜色里的铁木和黄铜，15:30 换成潟湖浮潜。
// 2026-12-18：体验包同步成酒店现网的 5 项（对比报告附录 B），去掉三项已下架体验的图，新增马布岛和 Kapalai 两张。
import type { StaticImageData } from "next/image";
import hero from "@/media/web/hero-r2.jpg";
import day0900 from "@/media/web/day0900-r2.jpg";
import day1100 from "@/media/web/day1100.jpg";
import day1530 from "@/media/web/day1530-r5.jpg";
import day1730 from "@/media/web/day1730-r4.jpg";
import day2100 from "@/media/web/day2100-r2.jpg";
import night from "@/media/web/night-r9.jpg";
import stayVilla from "@/media/web/stay-villa-r4.jpg";
import stayDive from "@/media/web/stay-dive-r4.jpg";
import stayDine from "@/media/web/stay-dine-r5.jpg";
import room from "@/media/web/room-r5.jpg";
import assure from "@/media/web/assure.jpg";
import memberNight from "@/media/web/member-night.jpg";
import hall from "@/media/web/hall.jpg";
import pkgReef from "@/media/web/pkg-reef.jpg";
import pkgSpa from "@/media/web/pkg-spa.jpg";
import pkgBoat from "@/media/web/pkg-boat-r5.jpg";
import pkgMabul from "@/media/web/pkg-mabul.jpg";
import pkgKapalai from "@/media/web/pkg-kapalai.jpg";

export const img = {
  hero,
  night,
  assure,
  room,
  memberNight,
  hall,
  day0900,
  day1100,
  day1530,
  day1730,
  day2100,
  stayVilla,
  stayDive,
  stayDine,
  pkgReef,
  pkgSpa,
  pkgBoat,
  pkgMabul,
  pkgKapalai,
} satisfies Record<string, StaticImageData>;

export type ImgKey = keyof typeof img;
