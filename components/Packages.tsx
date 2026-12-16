"use client";
import { cny, packages } from "@/lib/content";
import { img } from "@/lib/images";
import { Media } from "./Media";
import { useInquiry } from "./Inquiry";

/**
 * 体验包：左边是标题和说明（随页面钉住），右边是一张带图的价目表。
 * 每一行就是一张图、一个名字、一个价格和一个开关，看图和比价在同一处，不用在拼贴和表格之间来回对（第四轮评审 F6、F7）。
 * 主按钮放在表格下面：点选完顺手就能带着已选项开始定制（F8）。
 */
export function Packages() {
  const { open, picked, toggle } = useInquiry();
  const n = picked.length;
  return (
    <section className="packages" id="packages" aria-labelledby="pk-h">
      <div className="packages__copy">
        <h2 id="pk-h" className="h-section">
          {packages.heading}
        </h2>
        <p className="packages__text">{packages.text}</p>
      </div>

      <div className="prices">
        <table className="prices__table">
          <caption className="sr-only">六种体验的官网标价和人民币粗估</caption>
          <thead>
            <tr>
              <th scope="col">体验</th>
              <th scope="col">官网标价（马币）</th>
              <th scope="col">约合人民币</th>
              <th scope="col">
                <span className="sr-only">加入询单</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {packages.items.map((p) => {
              const on = picked.includes(p.name);
              const label = on ? packages.added : packages.add;
              return (
                <tr key={p.key} className={on ? "is-on" : undefined}>
                  <th scope="row">
                    <div className="prices__item">
                      <Media src={img.pkg[p.key as keyof typeof img.pkg]} alt={p.alt} sizes="160px" className="prices__thumb" />
                      <span className="prices__name">{p.name}</span>
                    </div>
                  </th>
                  <td>
                    {p.price}
                    <span className="prices__unit">{p.unit}</span>
                  </td>
                  <td className="prices__cny">{cny(p.price)}</td>
                  <td className="prices__act">
                    {/* 可访问名称以可见文字开头（WCAG 2.5.3），再补上体验名 */}
                    <button className={`prices__add ${on ? "is-on" : ""}`} aria-label={`${label}：${p.name}`} onClick={() => toggle(p.name)}>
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
            {n > 0 ? packages.actionWith(n) : packages.action}
          </button>
          <p className="note">{packages.source}</p>
        </div>
      </div>
    </section>
  );
}
