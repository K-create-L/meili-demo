"use client";
import Link from "next/link";
import { cnyOf, experiences } from "@/lib/data";
import { img } from "@/lib/images";
import { fmt, href } from "@/lib/i18n";
import { Media } from "./Media";
import { useInquiry } from "./Inquiry";
import { useI18n } from "./I18n";

/**
 * 体验包：左边是标题和说明（随页面钉住），右边是一张带图的价目表。
 * 每一行就是一张图、一个名字、一个价格和一个开关，看图和比价在同一处，不用在拼贴和表格之间来回对（第四轮评审 F6、F7）。
 * 主按钮放在表格下面：点选完顺手就能带着已选项开始定制（F8）。
 * 2026-12-18 同步成酒店现网的 5 项；即将推出的 Spa 按钮写"开放时通知我"。
 */
export function Packages() {
  const { open, picked, toggle } = useInquiry();
  const { t, lang } = useI18n();
  const p = t.home.packages;
  const n = picked.length;
  return (
    <section className="packages" id="packages" aria-labelledby="pk-h">
      <div className="packages__copy">
        <h2 id="pk-h" className="h-section">
          {p.heading}
        </h2>
        <p className="packages__text">{p.text}</p>
        <Link className="link-arrow" href={href(lang, "/experiences")}>
          {p.all}
        </Link>
      </div>

      <div className="prices">
        <table className="prices__table">
          <caption className="sr-only">{p.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{p.colItem}</th>
              <th scope="col">{p.colRm}</th>
              <th scope="col">{p.colCny}</th>
              <th scope="col">
                <span className="sr-only">{p.colAdd}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {experiences.map((e) => {
              const id = `exp:${e.slug}` as const;
              const copy = t.experiences.items[e.slug];
              const on = picked.includes(id);
              const soon = e.status === "soon";
              const label = on ? t.ui.added : soon ? t.ui.notify : t.ui.add;
              return (
                <tr key={e.slug} className={on ? "is-on" : undefined}>
                  <th scope="row">
                    <div className="prices__item">
                      <Media src={img[e.img]} alt={t.img[e.img]} sizes="160px" className="prices__thumb" />
                      <span className="prices__name">
                        <Link href={href(lang, `/experiences/${e.slug}`)}>{copy.name}</Link>
                        <span className="prices__meta">
                          {soon && <span className="tag">{t.ui.soon}</span>}
                          {copy.duration}
                        </span>
                      </span>
                    </div>
                  </th>
                  <td>
                    {fmt(t.ui.rm, { n: e.rm })}
                    <span className="prices__unit">{t.units[e.unit]}</span>
                  </td>
                  <td className="prices__cny">{fmt(t.ui.approx, { n: cnyOf(e.rm) })}</td>
                  <td className="prices__act">
                    {/* 可访问名称以可见文字开头（WCAG 2.5.3），再补上体验名 */}
                    <button className={`prices__add ${on ? "is-on" : ""}`} aria-label={fmt(t.ui.addAria, { label, name: copy.name })} onClick={() => toggle(id)}>
                      {label}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="prices__foot">
          <button className="btn btn--primary" onClick={() => open()}>
            {n > 0 ? fmt(t.ui.startWith, { n }) : t.ui.start}
          </button>
          <p className="note">{t.experiences.source}</p>
        </div>
      </div>
    </section>
  );
}
