"use client";
import Link from "next/link";
import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getLenis, ignoreNextPop, popIgnored } from "@/lib/scroll";
import { cnyOf, experiences, interestIds, type InterestId } from "@/lib/data";
import type { Dict } from "@/lib/dict/zh";
import { fmt, href, intlLocale, type Locale } from "@/lib/i18n";
import { KEY_FORM, KEY_TRIP, prefsAllowed } from "@/lib/consent";
import { useI18n } from "./I18n";
import { IconClose } from "./Icons";

export type TripType = "leisure" | "dive" | "member" | "group";
const tripTypes: TripType[] = ["leisure", "dive", "member", "group"];
export type GuestKey = "a1" | "a2" | "a2c1" | "a2c2" | "a3";
const guestKeys: GuestKey[] = ["a1", "a2", "a2c1", "a2c2", "a3"];

type Focus = "date" | "guests" | "note";
export type OpenOpts = { interest?: InterestId; focus?: Focus; note?: string; type?: TripType };
type Trip = { arrive: string; leave: string; undecided: boolean; month: string; guests: GuestKey; size: string; type: TripType };
type Ctx = {
  open: (opts?: OpenOpts) => void;
  picked: InterestId[];
  toggle: (item: InterestId) => void;
  trip: Trip;
};
const blankTrip: Trip = { arrive: "", leave: "", undecided: false, month: "", guests: "a2", size: "", type: "leisure" };

const InquiryCtx = createContext<Ctx>({ open: () => {}, picked: [], toggle: () => {}, trip: blankTrip });
export const useInquiry = () => useContext(InquiryCtx);

/** 询单里一项体验的名字：房型、套餐、体验从各自的文案里取，诗巴丹潜水单独一条。 */
export function interestName(id: InterestId, t: Dict) {
  if (id === "sipadan") return t.inquiry.sipadan;
  const [kind, slug] = id.split(":") as ["room" | "pkg" | "exp", string];
  if (kind === "room") return t.rooms.items[slug as keyof Dict["rooms"]["items"]].name;
  if (kind === "pkg") return t.packages.items[slug as keyof Dict["packages"]["items"]].name;
  const name = t.experiences.items[slug as keyof Dict["experiences"]["items"]].name;
  return experiences.find((e) => e.slug === slug)?.status === "soon" ? `${name}${t.ui.soonTag}` : name;
}

/** 体验的价格说明：马币标价、计价单位和人民币粗估。房型和套餐不显示价格（由顾问报价）。 */
function interestPrice(id: InterestId, t: Dict) {
  if (!id.startsWith("exp:")) return "";
  const e = experiences.find((x) => `exp:${x.slug}` === id);
  if (!e) return "";
  return `${fmt(t.ui.rm, { n: e.rm })} ${t.units[e.unit]} · ${fmt(t.ui.approx, { n: cnyOf(e.rm) })}`;
}

type Field = "arrive" | "leave" | "name" | "contact" | "consent";
type Errors = Partial<Record<Field, string>>;
const fieldOrder: Field[] = ["arrive", "leave", "name", "contact", "consent"];

/** 本地时区的 yyyy-mm-dd（toISOString 是 UTC，在东八区早上 8 点前会差一天）。 */
function localISO(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function nextDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + 1);
  return localISO(d);
}
/** 「12月20日」「20 Dec」这种短日期，按语言用浏览器自带的格式。 */
function short(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(intlLocale[lang], { month: "short", day: "numeric" }).format(new Date(`${iso}T12:00:00`));
}
function monthLabel(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(intlLocale[lang], { year: "numeric", month: "long" }).format(new Date(`${iso}-15T12:00:00`));
}
function datesText(tr: Trip, empty: string, t: Dict, lang: Locale) {
  if (tr.undecided) return tr.month ? fmt(t.inquiry.about, { month: monthLabel(tr.month, lang) }) : t.inquiry.noDates;
  if (!tr.arrive) return empty;
  return tr.leave ? fmt(t.inquiry.range, { a: short(tr.arrive, lang), b: short(tr.leave, lang) }) : fmt(t.inquiry.arriveOnly, { d: short(tr.arrive, lang) });
}
function guestsText(tr: Trip, t: Dict) {
  if (tr.type === "group") return tr.size ? fmt(t.inquiry.groupAbout, { n: tr.size }) : t.inquiry.groupDefault;
  return t.guests[tr.guests];
}

/** 手机号（至少 6 位数字）、微信号（字母开头 6–20 位）或邮箱，满足一种即可。 */
function contactOk(v: string) {
  const digits = v.replace(/\D/g, "").length;
  if (/^\+?[\d\s()-]+$/.test(v) && digits >= 6 && digits <= 15) return true;
  if (/^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/.test(v)) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

type Form = { name: string; contact: string; note: string; consent: boolean; marketing: boolean };
const blankForm: Form = { name: "", contact: "", note: "", consent: false, marketing: false };

function validate(trip: Trip, form: Form, today: string, t: Dict): Errors {
  const e: Errors = {};
  const m = t.inquiry.errors;
  if (!trip.undecided && !trip.arrive && trip.type !== "member") e.arrive = m.arriveReq;
  else if (trip.arrive && today && trip.arrive < today) e.arrive = m.arrivePast;
  if (trip.leave && trip.arrive && trip.leave <= trip.arrive) e.leave = m.leaveBefore;
  else if (trip.leave && today && trip.leave <= today) e.leave = m.leavePast;
  if (!form.name.trim()) e.name = m.name;
  const c = form.contact.trim();
  if (!c) e.contact = m.contactReq;
  else if (!contactOk(c)) e.contact = m.contactBad;
  if (!form.consent) e.consent = m.consent;
  return e;
}

type Snapshot = { trip: Trip; picked: InterestId[]; form: Form; id: string; at: string };
function summaryRows({ trip, picked, form }: Pick<Snapshot, "trip" | "picked" | "form">, t: Dict, lang: Locale) {
  const s = t.inquiry.sum;
  const sep = t.inquiry.listSep;
  const rows = [
    { k: s.type, v: t.tripTypes[trip.type] },
    { k: s.date, v: datesText(trip, s.notYet, t, lang) },
  ];
  if (trip.type !== "member") {
    rows.push(
      { k: s.guests, v: trip.type === "group" && !trip.size ? s.notYet : guestsText(trip, t) },
      { k: s.interests, v: picked.length ? picked.map((p) => interestName(p, t)).join(sep) : s.none },
    );
  }
  rows.push({ k: s.name, v: form.name.trim() }, { k: s.contact, v: form.contact.trim() });
  if (form.note.trim()) rows.push({ k: s.note, v: form.note.trim() });
  if (form.marketing) rows.push({ k: s.marketing, v: s.yes });
  return rows;
}

// 刷新页面不丢已填内容：访客同意了"偏好"存储时，才存在本标签页的 sessionStorage 里，提交成功后清空。
function load<T>(key: string): T | null {
  if (!prefsAllowed()) return null;
  try {
    const v = sessionStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function save(key: string, v: unknown) {
  if (!prefsAllowed()) return;
  try {
    sessionStorage.setItem(key, JSON.stringify(v));
  } catch {}
}
/** 存下来的旧值可能来自旧版本（当时存的是中文），不认识的一律换回默认值。 */
function cleanTrip(raw: Partial<Trip> | undefined): Trip {
  const t = { ...blankTrip, ...raw };
  if (!tripTypes.includes(t.type)) t.type = "leisure";
  if (!guestKeys.includes(t.guests)) t.guests = "a2";
  return t;
}
const cleanPicked = (raw: unknown) => (Array.isArray(raw) ? raw.filter((x): x is InterestId => interestIds.includes(x as InterestId)) : []);

export function InquiryProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [isOpen, setOpen] = useState(false);
  const [{ picked, announcement }, setSelection] = useState({ picked: [] as InterestId[], announcement: "" });
  const setPicked = useCallback((items: InterestId[]) => setSelection({ picked: items, announcement: "" }), []);
  const tRef = useRef(t);
  tRef.current = t;
  const selectInterest = useCallback((item: InterestId, addOnly: boolean) => {
    setSelection((current) => {
      const removing = current.picked.includes(item);
      if (addOnly && removing) return current;
      const picked = removing ? current.picked.filter((x) => x !== item) : [...current.picked, item];
      const name = interestName(item, tRef.current);
      const announcement = fmt(removing ? tRef.current.ui.announceRemove : tRef.current.ui.announceAdd, { item: name, n: picked.length });
      return { picked, announcement };
    });
  }, []);
  const [trip, setTrip] = useState<Trip>(blankTrip);
  const [entry, setEntry] = useState<OpenOpts>({});
  const lastFocus = useRef<HTMLElement | null>(null);
  // 出行类型是不是某个入口（会籍、包岛、潜水卡）替访客选的；是的话，从普通入口再打开时恢复成"度假"。
  const typeFromEntry = useRef(false);
  // 打开抽屉时往浏览器历史里压一条 #inquiry：按后退只关抽屉，不离开页面也不跳位置
  const pushed = useRef(false);
  const openRef = useRef(false);
  // 恢复完成（状态已经换成存下的内容）以后才开始存，否则会先把空表单写回去
  const [restored, setRestored] = useState(false);

  const open = useCallback(
    (opts: OpenOpts = {}) => {
      lastFocus.current = document.activeElement as HTMLElement;
      const { interest, type } = opts;
      if (interest) selectInterest(interest, true);
      if (type) {
        typeFromEntry.current = true;
        setTrip((tr) => ({ ...tr, type }));
      } else if (typeFromEntry.current) {
        typeFromEntry.current = false;
        setTrip((tr) => ({ ...tr, type: "leisure" }));
      }
      setEntry({ ...opts });
      setOpen(true);
      // 地址栏写上 #inquiry：可以分享，刷新后还能回到询单
      if (location.hash !== "#inquiry") {
        history.pushState(null, "", "#inquiry");
        pushed.current = true;
      }
    },
    [selectInterest],
  );

  const toggle = useCallback((item: InterestId) => selectInterest(item, false), [selectInterest]);

  const close = useCallback(() => {
    setOpen(false);
    if (pushed.current) {
      // 撤掉打开时压进去的那条历史，地址回到打开前的样子
      pushed.current = false;
      ignoreNextPop();
      history.back();
    } else {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
    lastFocus.current?.focus?.();
  }, []);

  const reset = useCallback(() => {
    setPicked([]);
    setTrip(blankTrip);
    typeFromEntry.current = false;
  }, [setPicked]);

  useEffect(() => {
    openRef.current = isOpen;
    const l = getLenis();
    if (isOpen) l?.stop();
    else l?.start();
    document.documentElement.classList.toggle("drawer-open", isOpen);
  }, [isOpen]);

  // 带 #inquiry 打开页面时直接打开询单；按后退离开 #inquiry 时关抽屉，按前进回到 #inquiry 时再打开
  useEffect(() => {
    const id = window.setTimeout(() => !openRef.current && location.hash === "#inquiry" && open(), 300);
    const onPop = () => {
      if (popIgnored()) return;
      if (openRef.current && location.hash !== "#inquiry") {
        pushed.current = false;
        setOpen(false);
        lastFocus.current?.focus?.();
      } else if (!openRef.current && location.hash === "#inquiry") {
        open();
      }
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("popstate", onPop);
    };
  }, [open]);

  useEffect(() => {
    const saved = load<{ trip: Trip; picked: InterestId[] }>(KEY_TRIP);
    if (saved) {
      setTrip(cleanTrip(saved.trip));
      setPicked(cleanPicked(saved.picked));
    }
    setRestored(true);
  }, [setPicked]);
  useEffect(() => {
    if (restored) save(KEY_TRIP, { trip, picked });
  }, [restored, trip, picked]);

  return (
    <InquiryCtx.Provider value={{ open, picked, toggle, trip }}>
      {children}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <Drawer isOpen={isOpen} onClose={close} picked={picked} toggle={toggle} trip={trip} setTrip={setTrip} entry={entry} setPicked={setPicked} onSent={reset} />
    </InquiryCtx.Provider>
  );
}

function Drawer({
  isOpen,
  onClose,
  picked,
  toggle,
  trip,
  setTrip,
  entry,
  setPicked,
  onSent,
}: {
  isOpen: boolean;
  onClose: () => void;
  picked: InterestId[];
  toggle: (item: InterestId) => void;
  trip: Trip;
  setTrip: React.Dispatch<React.SetStateAction<Trip>>;
  entry: OpenOpts;
  setPicked: (items: InterestId[]) => void;
  onSent: () => void;
}) {
  const { t, lang } = useI18n();
  const q = t.inquiry;
  const panel = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<Form>(blankForm);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [sent, setSent] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const failureBox = useRef<HTMLDivElement>(null);
  const submitTimer = useRef<number | undefined>(undefined);
  const [today, setToday] = useState("");
  const [formReady, setFormReady] = useState(false);

  useEffect(() => {
    setToday(localISO(new Date()));
    const saved = load<Form>(KEY_FORM);
    if (saved) setForm({ ...blankForm, ...saved });
    setFormReady(true);
  }, []);
  useEffect(() => {
    if (formReady) save(KEY_FORM, form);
  }, [formReady, form]);
  const [copied, setCopied] = useState(false);

  // 点过一次提交以后，访客每改一处就重新校验：改好的红字立即消失，汇总也跟着更新。
  useEffect(() => {
    if (attempted) setErrors(validate(trip, form, today, t));
  }, [attempted, trip, form, today, t]);

  useEffect(() => {
    setBusy(false);
    if (!isOpen || !formReady) return;
    setFailure("");
    setCopied(false);
    const note = entry.note;
    if (note) {
      setForm((f) => (f.note.includes(note) ? f : { ...f, note: f.note ? `${f.note}\n${note}` : note }));
    }
    const focusField = note ? "note" : entry.focus;
    // 每次打开都是一份干净的表单状态：不带上次的报错，也不停在上次的成功页。
    setSent(null);
    setErrors({});
    setAttempted(false);
    const id = window.setTimeout(() => {
      const sel =
        focusField === "guests" ? "#iq-guests" : focusField === "date" ? "#iq-arrive:not(:disabled), #iq-month" : focusField === "note" ? "#iq-note" : "#iq-title";
      const target = panel.current?.querySelector<HTMLElement>(sel) ?? panel.current?.querySelector<HTMLElement>("#iq-title");
      if (!note && panel.current?.contains(document.activeElement)) return;
      target?.focus();
      if (target instanceof HTMLTextAreaElement) target.setSelectionRange(target.value.length, target.value.length);
    }, 420);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button:enabled, input:enabled, select:enabled, textarea:enabled, a[href], summary");
        const first = f[0];
        const last = f[f.length - 1];
        if (!panel.current.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && (document.activeElement === first || document.activeElement?.id === "iq-title")) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(submitTimer.current);
      submitTimer.current = undefined;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, entry, formReady, onClose]);

  // 提交成功后把焦点交给成功提示，避免焦点掉回页面底层。
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  useEffect(() => {
    if (failure) failureBox.current?.focus();
  }, [failure]);

  function focusError(field: Field) {
    const el = panel.current?.querySelector<HTMLElement>(`#iq-${field}`);
    el?.focus();
    el?.scrollIntoView({ block: "center" });
  }

  function copyInquiry(snapshot: Pick<Snapshot, "trip" | "picked" | "form"> & { id?: string }) {
    const rows = summaryRows(snapshot, t, lang);
    if (snapshot.id) rows.unshift({ k: q.done.id, v: snapshot.id });
    const text = rows.map((row) => fmt(q.sum.kv, { k: row.k, v: row.v })).join("\n");
    navigator.clipboard?.writeText(text).then(
      () => setCopied(true),
      () => {},
    );
  }

  function edit(snapshot: Snapshot) {
    setTrip(snapshot.trip);
    setPicked(snapshot.picked);
    setForm(snapshot.form);
    setSent(null);
    setCopied(false);
    panel.current?.querySelector<HTMLElement>("#iq-title")?.focus();
  }

  const set = (k: "name" | "contact" | "note") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitTimer.current !== undefined) return;
    setAttempted(true);
    const next = validate(trip, form, today, t);
    setErrors(next);
    const first = fieldOrder.find((k) => next[k]);
    if (first) {
      focusError(first);
      return;
    }
    // 演示用的询单编号：日期加四位随机数。正式版由后端生成。
    const now = new Date();
    const id = `MEILI-${localISO(now).slice(2).replace(/-/g, "")}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const snapshot: Snapshot = { trip, picked, form, id, at: now.toISOString() };
    setBusy(true);
    panel.current?.querySelector<HTMLElement>("#iq-title")?.focus({ preventScroll: true });
    setFailure("");
    setCopied(false);
    submitTimer.current = window.setTimeout(() => {
      submitTimer.current = undefined;
      setBusy(false);
      if (navigator.onLine === false || new URLSearchParams(location.search).has("fail")) {
        setFailure(navigator.onLine === false ? q.fail.offline : q.fail.server);
        return;
      }
      setSent(snapshot);
      setForm(blankForm);
      setAttempted(false);
      setErrors({});
      onSent();
    }, 900);
  }

  const errorKeys = fieldOrder.filter((k) => errors[k]);
  const dateRequired = trip.type !== "member" && !trip.undecided;
  const months = today
    ? Array.from({ length: 12 }, (_, i) => {
        const start = new Date(`${today}T12:00:00`);
        start.setDate(1);
        start.setMonth(start.getMonth() + i);
        return localISO(start).slice(0, 7);
      })
    : [];
  const [consentBefore, consentAfter] = q.consent.split("{link}");

  return (
    <div className={`drawer ${isOpen ? "is-open" : ""}`} aria-hidden={!isOpen}>
      <div className="drawer__scrim" onClick={onClose} />
      <div className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="iq-title" ref={panel} data-lenis-prevent inert={!isOpen}>
        <div className="drawer__head">
          <h2 id="iq-title" className="drawer__title" tabIndex={-1}>
            {q.title}
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label={q.closeAria}>
            <IconClose />
          </button>
        </div>

        {sent ? (
          <div className="drawer__done" role="status" tabIndex={-1} ref={done}>
            <p className="drawer__done-title">{fmt(q.done.title, { name: sent.form.name.trim() })}</p>
            <p className="drawer__done-lead">{fmt(q.done.lead, { contact: sent.form.contact.trim() })}</p>
            <p className="drawer__done-id">
              <span>{q.done.id}</span>
              <strong>{sent.id}</strong>
            </p>
            <div className="drawer__done-actions">
              <button className="btn btn--primary" onClick={onClose}>
                {q.done.back}
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => edit(sent)}>
                {q.done.edit}
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => copyInquiry(sent)}>
                {copied ? q.copied : q.copy}
              </button>
            </div>
            <details className="drawer__details">
              <summary>{q.done.view}</summary>
              <dl className="drawer__sum">
                {summaryRows(sent, t, lang).map((r) => (
                  <div key={r.k}>
                    <dt>{r.k}</dt>
                    <dd>{r.v}</dd>
                  </div>
                ))}
              </dl>
            </details>
            <p className="drawer__next-h">{q.done.next}</p>
            <ol className="drawer__steps">
              {q.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className="drawer__pending">
              <span className="pending">{t.ui.pending}</span>
              {q.done.pending}
            </p>
            <p className="drawer__demo">{q.done.demo}</p>
          </div>
        ) : (
          <form className="iq" onSubmit={submit} noValidate>
            <p className="iq__lead">
              {q.lead}
              {dateRequired && q.leadDate}
            </p>

            {errorKeys.length > 0 && (
              <p className="iq__summary" role="alert">
                {fmt(q.errSummary, { n: errorKeys.length })}
                {errorKeys.map((k, i) => (
                  <Fragment key={k}>
                    {i > 0 && q.listSep}
                    <button type="button" className="iq__errlink" onClick={() => focusError(k)}>
                      {q.fields[k]}
                    </button>
                  </Fragment>
                ))}
                {q.listEnd}
              </p>
            )}

            <fieldset className="iq__chips" disabled={busy}>
              <legend className="iq__legend">{q.type}</legend>
              {tripTypes.map((ty) => (
                <label key={ty} className="chip">
                  <input type="radio" name="type" value={ty} checked={trip.type === ty} onChange={() => setTrip((s) => ({ ...s, type: ty }))} />
                  <span>{t.tripTypes[ty]}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="iq__row" disabled={busy}>
              <legend className="iq__legend">{q.dates}</legend>
              <FieldBox id="iq-arrive" label={dateRequired ? q.arrive : q.arriveOpt} error={errors.arrive}>
                <input
                  id="iq-arrive"
                  name="arrive"
                  type="date"
                  disabled={trip.undecided}
                  min={today || undefined}
                  value={trip.arrive}
                  onChange={(e) => setTrip((s) => ({ ...s, arrive: e.target.value }))}
                  aria-required={dateRequired}
                  aria-invalid={!!errors.arrive}
                  aria-describedby="iq-arrive-err"
                />
              </FieldBox>
              <FieldBox id="iq-leave" label={q.leaveOpt} error={errors.leave}>
                <input
                  id="iq-leave"
                  name="leave"
                  type="date"
                  disabled={trip.undecided}
                  min={trip.arrive ? nextDay(trip.arrive) : today ? nextDay(today) : undefined}
                  value={trip.leave}
                  onChange={(e) => setTrip((s) => ({ ...s, leave: e.target.value }))}
                  aria-invalid={!!errors.leave}
                  aria-describedby="iq-leave-err"
                />
              </FieldBox>
              <label className="iq__check">
                <input
                  type="checkbox"
                  checked={trip.undecided}
                  onChange={(e) => {
                    const undecided = e.target.checked;
                    setTrip((tr) => ({ ...tr, undecided, arrive: "", leave: "" }));
                  }}
                />
                <span>{q.undecided}</span>
              </label>
              {trip.undecided && (
                <FieldBox id="iq-month" label={q.month}>
                  <select id="iq-month" value={trip.month} onChange={(e) => setTrip((tr) => ({ ...tr, month: e.target.value }))}>
                    <option value="">{q.monthUnsure}</option>
                    {months.map((month) => (
                      <option key={month} value={month}>
                        {monthLabel(month, lang)}
                      </option>
                    ))}
                  </select>
                </FieldBox>
              )}
            </fieldset>

            {trip.type !== "member" &&
              (trip.type === "group" ? (
                <FieldBox id="iq-guests" label={q.groupSize}>
                  <input
                    disabled={busy}
                    id="iq-guests"
                    name="size"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={9999}
                    placeholder={q.groupPh}
                    value={trip.size}
                    onChange={(e) => setTrip((s) => ({ ...s, size: e.target.value.replace(/\D/g, "") }))}
                  />
                </FieldBox>
              ) : (
                <FieldBox id="iq-guests" label={q.guests}>
                  <select
                    disabled={busy}
                    id="iq-guests"
                    name="guests"
                    value={trip.guests}
                    onChange={(e) => setTrip((s) => ({ ...s, guests: e.target.value as GuestKey }))}
                  >
                    {guestKeys.map((g) => (
                      <option key={g} value={g}>
                        {t.guests[g]}
                      </option>
                    ))}
                  </select>
                </FieldBox>
              ))}

            <FieldBox id="iq-name" label={q.name} error={errors.name}>
              <input
                disabled={busy}
                id="iq-name"
                name="name"
                autoComplete="name"
                placeholder={q.namePh}
                value={form.name}
                onChange={set("name")}
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby="iq-name-err"
              />
            </FieldBox>
            <FieldBox id="iq-contact" label={q.contact} error={errors.contact}>
              <input
                disabled={busy}
                id="iq-contact"
                name="contact"
                placeholder={q.contactPh}
                value={form.contact}
                onChange={set("contact")}
                aria-required="true"
                aria-invalid={!!errors.contact}
                aria-describedby="iq-contact-err"
              />
            </FieldBox>

            {trip.type !== "member" && (
              <fieldset className="iq__chips" disabled={busy}>
                <legend className="iq__legend">{q.interests}</legend>
                {interestIds.map((id) => {
                  const price = interestPrice(id, t);
                  return (
                    <label key={id} className="chip">
                      <input type="checkbox" name="interest" value={id} checked={picked.includes(id)} onChange={() => toggle(id)} />
                      <span>
                        {interestName(id, t)}
                        {price && <small className="chip__price">{price}</small>}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            )}

            <FieldBox id="iq-note" label={q.note}>
              <textarea
                disabled={busy}
                id="iq-note"
                name="note"
                rows={3}
                placeholder={trip.type === "member" ? q.notePhMember : q.notePh}
                value={form.note}
                onChange={set("note")}
              />
            </FieldBox>

            <div className={`field field--check ${errors.consent ? "has-error" : ""}`}>
              <label className="iq__consent">
                <input
                  id="iq-consent"
                  type="checkbox"
                  disabled={busy}
                  checked={form.consent}
                  onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
                  aria-required="true"
                  aria-invalid={!!errors.consent}
                  aria-describedby="iq-consent-err"
                />
                <span>
                  {consentBefore}
                  <Link href={href(lang, "/privacy")} target="_blank">
                    {q.consentLink}
                  </Link>
                  {consentAfter}
                </span>
              </label>
              <p id="iq-consent-err" className="field__error">
                {errors.consent}
              </p>
            </div>
            {trip.type === "member" && (
              <label className="iq__consent iq__consent--opt">
                <input type="checkbox" disabled={busy} checked={form.marketing} onChange={(e) => setForm((f) => ({ ...f, marketing: e.target.checked }))} />
                <span>{q.marketing}</span>
              </label>
            )}

            <div className="iq__submit">
              <p className="note">{q.demo}</p>
              {failure && (
                <div className="iq__fail" role="alert" tabIndex={-1} ref={failureBox}>
                  <p className="iq__fail-title">{q.fail.title}</p>
                  <p>{fmt(q.fail.body, { reason: failure })}</p>
                  <div className="iq__fail-actions">
                    <button type="submit" className="btn btn--primary btn--sm">
                      {q.fail.retry}
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => copyInquiry({ trip, picked, form })}>
                      {copied ? q.copied : q.copy}
                    </button>
                  </div>
                </div>
              )}
              <button type="submit" disabled={busy} aria-busy={busy} className={`btn btn--primary btn--block${busy ? " is-busy" : ""}`}>
                {busy ? q.submitting : q.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function FieldBox({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      {children}
      <p id={`${id}-err`} className="field__error">
        {error}
      </p>
    </div>
  );
}

/** 首屏和收尾共用的询单条：三格，点哪格就打开询单并聚焦对应字段；已填的日期和人数会显示在格子里。 */
export function InquiryBar() {
  const { open, trip } = useInquiry();
  const { t, lang } = useI18n();
  return (
    <div className="iqbar">
      <button className="iqbar__cell" onClick={() => open({ focus: "date" })}>
        <span className="iqbar__k">{t.inquiry.bar.dates}</span>
        <span className="iqbar__v">{datesText(trip, t.inquiry.bar.pick, t, lang)}</span>
      </button>
      <button className="iqbar__cell" onClick={() => open({ focus: "guests" })}>
        <span className="iqbar__k">{t.inquiry.bar.guests}</span>
        <span className="iqbar__v">{guestsText(trip, t)}</span>
      </button>
      <button className="iqbar__go" onClick={() => open()}>
        {t.ui.start}
      </button>
    </div>
  );
}
