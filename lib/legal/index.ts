// 法律页正文：按语言取，并和文案表一样在构建时核对三份是否齐全。
import type { Locale } from "../i18n";
import { diffDict } from "../dict";
import { legalZh, type Legal } from "./zh";
import { legalEn } from "./en";
import { legalMs } from "./ms";

const docs: Record<Locale, Legal> = { zh: legalZh, en: legalEn, ms: legalMs };
export const getLegal = (lang: Locale) => docs[lang];

const errs: string[] = [];
diffDict(legalZh, legalEn, "legal", "en", errs);
diffDict(legalZh, legalMs, "legal", "ms", errs);
if (errs.length && process.env.I18N_DRAFT !== "1") {
  throw new Error(`法律页三语不齐全（${errs.length} 处）：\n${errs.slice(0, 40).join("\n")}`);
}
