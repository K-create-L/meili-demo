"use client";
import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getLenis, ignoreNextPop, popIgnored } from "@/lib/scroll";
import { cny, guestOptions, nextSteps, packages, tripTypes, type TripType } from "@/lib/content";
import { IconClose } from "./Icons";

type Focus = "date" | "guests" | "note";
type OpenOpts = { interest?: string; focus?: Focus; note?: string; type?: TripType };
type Trip = { arrive: string; leave: string; undecided: boolean; month: string; guests: string; size: string; type: TripType };
type Ctx = {
  open: (opts?: OpenOpts) => void;
  picked: string[];
  toggle: (item: string) => void;
  trip: Trip;
};
const GROUP: TripType = "企业包岛或团队";
const MEMBER: TripType = "黑金会籍";
const blankTrip: Trip = { arrive: "", leave: "", undecided: false, month: "", guests: guestOptions[1], size: "", type: "度假" };

const InquiryCtx = createContext<Ctx>({ open: () => {}, picked: [], toggle: () => {}, trip: blankTrip });
export const useInquiry = () => useContext(InquiryCtx);

// 抽屉里可选的体验：房型、诗巴丹潜水，再加六个体验包（带现网价格和人民币粗估）。
const interestList = [
  { name: "全景露台房", price: "" },
  { name: "诗巴丹潜水", price: "" },
  ...packages.items.map((p) => ({ name: p.name, price: `${p.price} ${p.unit}，${cny(p.price)}` })),
];

type Field = "arrive" | "leave" | "name" | "contact";
type Errors = Partial<Record<Field, string>>;
const fieldOrder: Field[] = ["arrive", "leave", "name", "contact"];
const fieldName: Record<Field, string> = { arrive: "到达日期", leave: "离开日期", name: "称呼", contact: "手机、微信或邮箱" };

/** 本地时区的 yyyy-mm-dd（toISOString 是 UTC，在东八区早上 8 点前会差一天）。 */
function localISO(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function nextDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + 1);
  return localISO(d);
}
/** 「12月20日」这种短日期。 */
function short(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}月${d}日`;
}
function monthLabel(iso: string) {
  const [year, month] = iso.split("-");
  return `${year} 年 ${Number(month)} 月`;
}
function datesText(t: Trip, empty: string) {
  if (t.undecided) return t.month ? `大约 ${monthLabel(t.month)}` : "日期未定";
  if (!t.arrive) return empty;
  return t.leave ? `${short(t.arrive)} – ${short(t.leave)}` : `${short(t.arrive)} 到达`;
}
function guestsText(t: Trip) {
  if (t.type === GROUP) return t.size ? `约 ${t.size} 位` : "团队人数";
  return t.guests;
}

/** 手机号（至少 6 位数字）、微信号（字母开头 6–20 位）或邮箱，满足一种即可。 */
function contactOk(v: string) {
  const digits = v.replace(/\D/g, "").length;
  if (/^\+?[\d\s()-]+$/.test(v) && digits >= 6 && digits <= 15) return true;
  if (/^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/.test(v)) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

type Form = { name: string; contact: string; note: string };
const blankForm: Form = { name: "", contact: "", note: "" };

function validate(trip: Trip, form: Form, today: string): Errors {
  const e: Errors = {};
  if (!trip.undecided && !trip.arrive && trip.type !== MEMBER) e.arrive = "请选择到达日期；还没定的话，勾选下面的「日期还没定」。";
  else if (trip.arrive && today && trip.arrive < today) e.arrive = "到达日期不能早于今天，请重新选择。";
  if (trip.leave && trip.arrive && trip.leave <= trip.arrive) e.leave = "离开日期要晚于到达日期，请重新选择。";
  else if (trip.leave && today && trip.leave <= today) e.leave = "离开日期要晚于今天，请重新选择。";
  if (!form.name.trim()) e.name = "请填写称呼，顾问回复时会用到。";
  const c = form.contact.trim();
  if (!c) e.contact = "请留下手机号、微信号或邮箱，否则顾问没法联系你。";
  else if (!contactOk(c)) e.contact = "这看起来不像手机号、微信号或邮箱。手机号至少 6 位数字；微信号以字母开头，6–20 位。";
  return e;
}

type Snapshot = { trip: Trip; picked: string[]; form: Form };
function summaryRows({ trip, picked, form }: Snapshot) {
  const rows = [
    { k: "出行类型", v: trip.type },
    { k: "日期", v: datesText(trip, "还没定") },
  ];
  if (trip.type !== MEMBER) {
    rows.push(
      { k: "人数", v: trip.type === GROUP && !trip.size ? "还没定" : guestsText(trip) },
      { k: "想要的体验", v: picked.length ? picked.join("、") : "没有选，交给顾问推荐" },
    );
  }
  rows.push({ k: "称呼", v: form.name.trim() }, { k: "联系方式", v: form.contact.trim() });
  if (form.note.trim()) rows.push({ k: "备注", v: form.note.trim() });
  return rows;
}

// 刷新页面不丢已填内容：存在本标签页的 sessionStorage 里，提交成功后清空。
const KEY_TRIP = "meili-iq-trip";
const KEY_FORM = "meili-iq-form";
function load<T>(key: string): T | null {
  try {
    const v = sessionStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function save(key: string, v: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

export function InquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [{ picked, announcement }, setSelection] = useState({ picked: [] as string[], announcement: "" });
  const setPicked = useCallback((items: string[]) => setSelection({ picked: items, announcement: "" }), []);
  const selectInterest = useCallback((item: string, addOnly: boolean) => {
    setSelection((current) => {
      const removing = current.picked.includes(item);
      if (addOnly && removing) return current;
      const picked = removing ? current.picked.filter((x) => x !== item) : [...current.picked, item];
      const announcement = removing
        ? `已从询单移出：${item}，还有 ${picked.length} 项`
        : `已加入询单：${item}，共 ${picked.length} 项`;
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

  const open = useCallback((opts: OpenOpts = {}) => {
    lastFocus.current = document.activeElement as HTMLElement;
    const { interest, type } = opts;
    if (interest) selectInterest(interest, true);
    if (type) {
      typeFromEntry.current = true;
      setTrip((t) => ({ ...t, type }));
    } else if (typeFromEntry.current) {
      typeFromEntry.current = false;
      setTrip((t) => ({ ...t, type: "度假" }));
    }
    setEntry({ ...opts });
    setOpen(true);
    // 地址栏写上 #inquiry：可以分享，刷新后还能回到询单
    if (location.hash !== "#inquiry") {
      history.pushState(null, "", "#inquiry");
      pushed.current = true;
    }
  }, [selectInterest]);

  const toggle = useCallback((item: string) => {
    selectInterest(item, false);
  }, [selectInterest]);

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
    const saved = load<{ trip: Trip; picked: string[] }>(KEY_TRIP);
    if (saved) {
      setTrip({ ...blankTrip, ...saved.trip });
      setPicked(saved.picked ?? []);
    }
    setRestored(true);
  }, [setPicked]);
  useEffect(() => {
    if (restored) save(KEY_TRIP, { trip, picked });
  }, [restored, trip, picked]);

  return (
    <InquiryCtx.Provider value={{ open, picked, toggle, trip }}>
      {children}
      <p className="sr-only" aria-live="polite">{announcement}</p>
      <Drawer
        isOpen={isOpen}
        onClose={close}
        picked={picked}
        toggle={toggle}
        trip={trip}
        setTrip={setTrip}
        entry={entry}
        setPicked={setPicked}
        onSent={reset}
      />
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
  picked: string[];
  toggle: (item: string) => void;
  trip: Trip;
  setTrip: React.Dispatch<React.SetStateAction<Trip>>;
  entry: OpenOpts;
  setPicked: (items: string[]) => void;
  onSent: () => void;
}) {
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
    if (attempted) setErrors(validate(trip, form, today));
  }, [attempted, trip, form, today]);

  useEffect(() => {
    setBusy(false);
    if (!isOpen || !formReady) return;
    setFailure("");
    setCopied(false);
    const note = entry.note;
    if (note) {
      setForm((f) => f.note.includes(note) ? f : { ...f, note: f.note ? `${f.note}\n${note}` : note });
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

  function copyInquiry(snapshot: Snapshot) {
    const text = summaryRows(snapshot).map((row) => `${row.k}：${row.v}`).join("\n");
    navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {});
  }

  function edit(snapshot: Snapshot) {
    setTrip(snapshot.trip);
    setPicked(snapshot.picked);
    setForm(snapshot.form);
    setSent(null);
    setCopied(false);
    panel.current?.querySelector<HTMLElement>("#iq-title")?.focus();
  }

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitTimer.current !== undefined) return;
    setAttempted(true);
    const next = validate(trip, form, today);
    setErrors(next);
    const first = fieldOrder.find((k) => next[k]);
    if (first) {
      focusError(first);
      return;
    }
    const snapshot = { trip, picked, form };
    setBusy(true);
    panel.current?.querySelector<HTMLElement>("#iq-title")?.focus({ preventScroll: true });
    setFailure("");
    setCopied(false);
    submitTimer.current = window.setTimeout(() => {
      submitTimer.current = undefined;
      setBusy(false);
      if (navigator.onLine === false || new URLSearchParams(location.search).has("fail")) {
        setFailure(navigator.onLine === false ? "网络好像断开了" : "服务器暂时没有回应（演示）");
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
  const dateRequired = trip.type !== MEMBER && !trip.undecided;
  const months = today ? Array.from({ length: 12 }, (_, i) => {
    const start = new Date(`${today}T12:00:00`);
    start.setDate(1);
    start.setMonth(start.getMonth() + i);
    return localISO(start).slice(0, 7);
  }) : [];

  return (
    <div className={`drawer ${isOpen ? "is-open" : ""}`} aria-hidden={!isOpen}>
      <div className="drawer__scrim" onClick={onClose} />
      <div
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="iq-title"
        ref={panel}
        data-lenis-prevent
        inert={!isOpen}
      >
        <div className="drawer__head">
          <h2 id="iq-title" className="drawer__title" tabIndex={-1}>
            定制询单
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="关闭询单">
            <IconClose />
          </button>
        </div>

        {sent ? (
          <div className="drawer__done" role="status" tabIndex={-1} ref={done}>
            <p className="drawer__done-title">{sent.form.name.trim()}，询单已收到。</p>
            <p className="drawer__done-lead">顾问会通过「{sent.form.contact.trim()}」联系你，和你一起把日期、人数和想做的事定下来。</p>
            <div className="drawer__done-actions">
              <button className="btn btn--primary" onClick={onClose}>回到页面</button>
              <button className="btn btn--ghost btn--sm" onClick={() => edit(sent)}>修改这份询单</button>
              <button className="btn btn--ghost btn--sm" onClick={() => copyInquiry(sent)}>
                {copied ? "已复制，可以粘贴到微信" : "复制这份询单"}
              </button>
            </div>
            <details className="drawer__details">
              <summary>查看这份询单</summary>
              <dl className="drawer__sum">
                {summaryRows(sent).map((r) => (
                  <div key={r.k}>
                    <dt>{r.k}</dt>
                    <dd>{r.v}</dd>
                  </div>
                ))}
              </dl>
            </details>
            <p className="drawer__next-h">接下来</p>
            <ol className="drawer__steps">
              {nextSteps.map((s, i) => (
                <li key={s}>{i === 0 ? `顾问收到询单，通过「${sent.form.contact.trim()}」联系你。` : s}</li>
              ))}
            </ol>
            <p className="drawer__pending"><span className="pending">上线前由酒店补齐</span>回复时限和企业微信二维码</p>
            <p className="drawer__demo">这是演示版，询单不会真的发出；正式版会推送给酒店顾问。</p>
          </div>
        ) : (
          <form className="iq" onSubmit={submit} noValidate>
            <p className="iq__lead">
              告诉我们日期、人数和想做的事，顾问会回复行程建议和报价。称呼和联系方式必填。{dateRequired && "请选择到达日期，或勾选「日期还没定」。"}
            </p>

            {errorKeys.length > 0 && (
              <p className="iq__summary" role="alert">
                还有 {errorKeys.length} 项需要补上：{errorKeys.map((k, i) => (
                  <Fragment key={k}>
                    {i > 0 && "、"}
                    <button type="button" className="iq__errlink" onClick={() => focusError(k)}>{fieldName[k]}</button>
                  </Fragment>
                ))}。
              </p>
            )}

            <fieldset className="iq__chips" disabled={busy}>
              <legend className="iq__legend">出行类型</legend>
              {tripTypes.map((t) => (
                <label key={t} className="chip">
                  <input
                    type="radio"
                    name="type"
                    value={t}
                    checked={trip.type === t}
                    onChange={() => setTrip((s) => ({ ...s, type: t }))}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="iq__row" disabled={busy}>
              <legend className="iq__legend">出行日期</legend>
              <FieldBox id="iq-arrive" label={dateRequired ? "到达" : "到达（选填）"} error={errors.arrive}>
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
              <FieldBox id="iq-leave" label="离开（选填）" error={errors.leave}>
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
                <input type="checkbox" checked={trip.undecided} onChange={(e) => {
                  const undecided = e.target.checked;
                  setTrip((t) => ({ ...t, undecided, arrive: "", leave: "" }));
                }} />
                <span>日期还没定</span>
              </label>
              {trip.undecided && (
                <FieldBox id="iq-month" label="大概几月（选填）">
                  <select id="iq-month" value={trip.month} onChange={(e) => setTrip((t) => ({ ...t, month: e.target.value }))}>
                    <option value="">还说不准</option>
                    {months.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}
                  </select>
                </FieldBox>
              )}
            </fieldset>

            {trip.type !== MEMBER && (trip.type === GROUP ? (
              <FieldBox id="iq-guests" label="大概人数（选填）">
                <input
                  disabled={busy}
                  id="iq-guests"
                  name="size"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={9999}
                  placeholder="例如 30"
                  value={trip.size}
                  onChange={(e) => setTrip((s) => ({ ...s, size: e.target.value.replace(/\D/g, "") }))}
                />
              </FieldBox>
            ) : (
              <FieldBox id="iq-guests" label="人数">
                <select
                  disabled={busy}
                  id="iq-guests"
                  name="guests"
                  value={trip.guests}
                  onChange={(e) => setTrip((s) => ({ ...s, guests: e.target.value }))}
                >
                  {guestOptions.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </FieldBox>
            ))}

            <FieldBox id="iq-name" label="称呼" error={errors.name}>
              <input
                disabled={busy}
                id="iq-name"
                name="name"
                autoComplete="name"
                placeholder="例如：王先生"
                value={form.name}
                onChange={set("name")}
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby="iq-name-err"
              />
            </FieldBox>
            <FieldBox id="iq-contact" label="手机、微信或邮箱" error={errors.contact}>
              <input
                disabled={busy}
                id="iq-contact"
                name="contact"
                placeholder="顾问用它联系你"
                value={form.contact}
                onChange={set("contact")}
                aria-required="true"
                aria-invalid={!!errors.contact}
                aria-describedby="iq-contact-err"
              />
            </FieldBox>

            {trip.type !== MEMBER && (
              <fieldset className="iq__chips" disabled={busy}>
                <legend className="iq__legend">想要的体验（可多选，选填）</legend>
                {interestList.map((item) => (
                  <label key={item.name} className="chip">
                    <input
                      type="checkbox"
                      name="interest"
                      value={item.name}
                      checked={picked.includes(item.name)}
                      onChange={() => toggle(item.name)}
                    />
                    <span>
                      {item.name}
                      {item.price && <small className="chip__price">{item.price}</small>}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            <FieldBox id="iq-note" label="还想告诉我们的（选填）">
              <textarea
                disabled={busy}
                id="iq-note"
                name="note"
                rows={3}
                placeholder={trip.type === MEMBER
                  ? "想了解会籍的哪些方面，比如储值档位、权益、家人能不能一起用"
                  : "例如：航班号和落地时间；蜜月旅行，想安排一晚海上晚餐。带孩子的话，写上孩子的年龄。"}
                value={form.note}
                onChange={set("note")}
              />
            </FieldBox>

            <div className="iq__submit">
              <p className="note">联系方式只用于顾问回复这份询单。隐私政策随正式版一起上线。演示版提交后不会真的发出。</p>
              {failure && (
                <div className="iq__fail" role="alert" tabIndex={-1} ref={failureBox}>
                  <p className="iq__fail-title">询单没有提交成功</p>
                  <p>{failure}。已填的内容都还在，可以再提交一次；也可以先复制这份询单，稍后再发给我们。</p>
                  <div className="iq__fail-actions">
                    <button type="submit" className="btn btn--primary btn--sm">再提交一次</button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => copyInquiry({ trip, picked, form })}>
                      {copied ? "已复制" : "复制这份询单"}
                    </button>
                  </div>
                </div>
              )}
              <button type="submit" disabled={busy} aria-busy={busy} className={`btn btn--primary btn--block${busy ? " is-busy" : ""}`}>
                {busy ? "正在提交…" : "提交询单"}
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
  return (
    <div className="iqbar">
      <button className="iqbar__cell" onClick={() => open({ focus: "date" })}>
        <span className="iqbar__k">出行日期</span>
        <span className="iqbar__v">{datesText(trip, "选择日期")}</span>
      </button>
      <button className="iqbar__cell" onClick={() => open({ focus: "guests" })}>
        <span className="iqbar__k">人数</span>
        <span className="iqbar__v">{guestsText(trip)}</span>
      </button>
      <button className="iqbar__go" onClick={() => open()}>
        开始定制
      </button>
    </div>
  );
}
