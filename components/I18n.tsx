"use client";
import { createContext, useContext } from "react";
import type { Dict } from "@/lib/dict/zh";
import type { Locale } from "@/lib/i18n";

/** 当前语言和它的整份文案。服务端布局只把这一种语言的文案传下来，别的语言不进页面。 */
const Ctx = createContext<{ t: Dict; lang: Locale } | null>(null);

export function I18nProvider({ t, lang, children }: { t: Dict; lang: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={{ t, lang }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n 必须放在 I18nProvider 里面");
  return v;
}
