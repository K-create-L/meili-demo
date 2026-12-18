"use client";
// 本站用到的全部本地存储，和 Cookie 说明页、同意横幅一一对应。本站不写任何 Cookie，只用浏览器的 localStorage 和 sessionStorage。
// 必要：同意记录（localStorage）、开场动画是否播过（sessionStorage）。
// 偏好（要同意才开）：记住语言（localStorage）、询单草稿（sessionStorage）。

export const KEY_CONSENT = "meili-consent";
export const KEY_INTRO = "meili-intro";
export const KEY_LANG = "meili-lang";
export const KEY_TRIP = "meili-iq-trip";
export const KEY_FORM = "meili-iq-form";

export type Consent = { prefs: boolean; at: string; v: 1 };

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY_CONSENT);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    return typeof c.prefs === "boolean" ? c : null;
  } catch {
    return null;
  }
}

export function writeConsent(prefs: boolean): Consent {
  const c: Consent = { prefs, at: new Date().toISOString(), v: 1 };
  try {
    localStorage.setItem(KEY_CONSENT, JSON.stringify(c));
    if (!prefs) {
      // 撤回同意时，把偏好类的存储一起清掉
      localStorage.removeItem(KEY_LANG);
      sessionStorage.removeItem(KEY_TRIP);
      sessionStorage.removeItem(KEY_FORM);
    }
  } catch {}
  window.dispatchEvent(new CustomEvent("meili-consent", { detail: c }));
  return c;
}

export const prefsAllowed = () => readConsent()?.prefs === true;
