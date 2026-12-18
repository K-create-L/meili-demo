"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { readConsent, writeConsent, type Consent } from "@/lib/consent";
import { href } from "@/lib/i18n";
import { useI18n } from "./I18n";
import { IconClose } from "./Icons";

/** 当前的同意状态：undefined 表示还没读到（服务端渲染和首帧），null 表示访客还没选。 */
export function useConsent() {
  const [c, setC] = useState<Consent | null | undefined>(undefined);
  useEffect(() => {
    setC(readConsent());
    const on = (e: Event) => setC((e as CustomEvent<Consent>).detail);
    window.addEventListener("meili-consent", on);
    return () => window.removeEventListener("meili-consent", on);
  }, []);
  return c;
}

/** 页脚的"Cookie 设置"调用它，重新打开横幅并展开设置。 */
export function openConsentSettings() {
  window.dispatchEvent(new Event("meili-consent-open"));
}

/** 三类存储的开关：必要（始终开）、偏好（可选）、分析和广告（本站没有，显示"未使用"）。横幅和 Cookie 说明页共用。 */
export function ConsentPrefs({ onSaved }: { onSaved?: () => void }) {
  const { t } = useI18n();
  const c = useConsent();
  const [prefs, setPrefs] = useState(false);
  const [saved, setSaved] = useState(false);
  const id = useId();
  useEffect(() => {
    if (c) setPrefs(c.prefs);
  }, [c]);

  return (
    <div className="prefs">
      <div className="prefs__row">
        <input type="checkbox" id={`${id}-n`} checked disabled aria-describedby={`${id}-nd`} />
        <div>
          <label htmlFor={`${id}-n`} className="prefs__t">
            {t.consent.necessaryT}
            <span className="prefs__tag">{t.consent.always}</span>
          </label>
          <p id={`${id}-nd`} className="prefs__d">
            {t.consent.necessaryD}
          </p>
        </div>
      </div>
      <div className="prefs__row">
        <input
          type="checkbox"
          id={`${id}-p`}
          checked={prefs}
          onChange={(e) => {
            setPrefs(e.target.checked);
            setSaved(false);
          }}
          aria-describedby={`${id}-pd`}
        />
        <div>
          <label htmlFor={`${id}-p`} className="prefs__t">
            {t.consent.prefsT}
          </label>
          <p id={`${id}-pd`} className="prefs__d">
            {t.consent.prefsD}
          </p>
        </div>
      </div>
      <div className="prefs__row">
        <input type="checkbox" id={`${id}-a`} checked={false} disabled aria-describedby={`${id}-ad`} />
        <div>
          <label htmlFor={`${id}-a`} className="prefs__t">
            {t.consent.analyticsT}
            <span className="prefs__tag">{t.consent.unused}</span>
          </label>
          <p id={`${id}-ad`} className="prefs__d">
            {t.consent.analyticsD}
          </p>
        </div>
      </div>
      <div className="prefs__foot">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => {
            writeConsent(prefs);
            setSaved(true);
            onSaved?.();
          }}
        >
          {t.consent.save}
        </button>
        <p className="prefs__saved" role="status">
          {saved ? t.consent.saved : ""}
        </p>
      </div>
    </div>
  );
}

/** 第一次来时出现在底部的横幅：不挡页面，选过以后不再出现；页脚的"Cookie 设置"可以再打开。 */
export function ConsentBanner() {
  const { t, lang } = useI18n();
  const c = useConsent();
  const [reopen, setReopen] = useState(false);
  const [settings, setSettings] = useState(false);

  useEffect(() => {
    const on = () => {
      setReopen(true);
      setSettings(true);
    };
    window.addEventListener("meili-consent-open", on);
    return () => window.removeEventListener("meili-consent-open", on);
  }, []);

  if (c === undefined || (c !== null && !reopen)) return null;
  const done = () => {
    setReopen(false);
    setSettings(false);
  };

  return (
    <section className="consent" aria-labelledby="consent-h" data-lenis-prevent>
      <div className="consent__inner">
        <div className="consent__copy">
          <h2 id="consent-h" className="consent__h">
            {t.consent.label}
          </h2>
          <p className="consent__text">
            {t.consent.text} <Link href={href(lang, "/cookies")}>{t.consent.more}</Link>
          </p>
        </div>
        {settings ? (
          <ConsentPrefs onSaved={done} />
        ) : (
          <div className="consent__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSettings(true)}>
              {t.consent.settings}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                writeConsent(false);
                done();
              }}
            >
              {t.consent.necessary}
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => {
                writeConsent(true);
                done();
              }}
            >
              {t.consent.accept}
            </button>
          </div>
        )}
        {reopen && (
          <button type="button" className="icon-btn consent__close" onClick={done} aria-label={t.ui.close}>
            <IconClose />
          </button>
        )}
      </div>
    </section>
  );
}
