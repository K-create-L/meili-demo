// 按语言取文案，并在构建时核对三份文案是否齐全：结构、条目数、非空、占位符一致、英文和马来文里没有漏翻的中文。
// 任何一条不符都直接抛错，让 next build 失败。
import type { Locale } from "../i18n";
import { zh, type Dict } from "./zh";
import { en } from "./en";
import { ms } from "./ms";

export type { Dict };

const dicts: Record<Locale, Dict> = { zh, en, ms };

export function getDict(lang: Locale): Dict {
  return dicts[lang];
}

const CJK = /[㐀-鿿豈-﫿]/;
const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

/** 拿参照语言（中文）逐项比对另一种语言，返回问题清单。 */
export function diffDict(ref: unknown, other: unknown, path: string, lang: Locale, errs: string[]) {
  if (typeof ref === "string") {
    if (typeof other !== "string") errs.push(`${lang} ${path}：应为文字`);
    else {
      if (ref.trim() && !other.trim()) errs.push(`${lang} ${path}：空白`);
      if (tokens(ref) !== tokens(other)) errs.push(`${lang} ${path}：占位符不一致（${tokens(ref)} ≠ ${tokens(other)}）`);
      if (lang !== "zh" && CJK.test(other)) errs.push(`${lang} ${path}：还有中文没翻译`);
    }
    return;
  }
  if (Array.isArray(ref)) {
    if (!Array.isArray(other)) return void errs.push(`${lang} ${path}：应为列表`);
    if (ref.length !== other.length) errs.push(`${lang} ${path}：条目数 ${other.length}，应为 ${ref.length}`);
    ref.forEach((x, i) => diffDict(x, other[i], `${path}[${i}]`, lang, errs));
    return;
  }
  if (ref && typeof ref === "object") {
    if (!other || typeof other !== "object") return void errs.push(`${lang} ${path}：应为对象`);
    const a = ref as Record<string, unknown>;
    const b = other as Record<string, unknown>;
    for (const k of Object.keys(a)) {
      if (!(k in b)) errs.push(`${lang} ${path}.${k}：缺失`);
      else diffDict(a[k], b[k], `${path}.${k}`, lang, errs);
    }
    for (const k of Object.keys(b)) if (!(k in a)) errs.push(`${lang} ${path}.${k}：多出来的条目`);
    return;
  }
  if (typeof ref !== typeof other) errs.push(`${lang} ${path}：类型不一致`);
}

export function checkDicts() {
  const errs: string[] = [];
  diffDict(zh, en, "", "en", errs);
  diffDict(zh, ms, "", "ms", errs);
  return errs;
}

// 模块一加载就核对：next build 生成任何一页时都会走到这里
const problems = checkDicts();
// 开发期间翻译还没完成时，可以用 I18N_DRAFT=1 临时跳过；正式构建不许设这个变量
if (problems.length && process.env.I18N_DRAFT !== "1") {
  throw new Error(`三语文案不齐全（${problems.length} 处）：\n${problems.slice(0, 40).join("\n")}`);
}
