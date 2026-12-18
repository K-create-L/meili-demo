"use client";
import { img } from "@/lib/images";
import { Media } from "./Media";
import { MembersActions } from "./MembersActions";
import { useI18n } from "./I18n";

/**
 * 四项建造上的重资产：左边钉住一张铁木栈道的近景，铁木用量排成大字；右边四行，每行写成一件住客用得上的事。
 * 工程术语放在注释里，正文只写身体感受（PRODUCT.md「讲体验，不讲工程」）。
 */
export function Assurance() {
  const { t } = useI18n();
  const a = t.home.assurance;
  return (
    <section className="assure" id="assurance" aria-labelledby="as-h">
      <div className="assure__visual">
        <Media src={img.assure} alt={t.img.assure} sizes="(min-width: 1024px) 520px, 90vw" className="assure__media" />
        <div className="assure__shade" />
        <div className="assure__fig">
          <p className="assure__num">
            {a.pre && <span className="assure__pre">{a.pre}</span>}
            {a.value}
            <span className="assure__unit">{a.unit}</span>
          </p>
          <p className="assure__cap">{a.caption}</p>
        </div>
      </div>
      <div className="assure__body">
        <h2 id="as-h" className="h-section">
          {a.heading}
        </h2>
        <p className="assure__lead">{a.text}</p>
        <ul className="assure__list" data-reveal>
          {a.items.map((it, i) => (
            <li key={it.title} className="assure__item" style={{ ["--i" as string]: i }}>
              <h3 className="assure__title">{it.title}</h3>
              <p className="assure__text">{it.text}</p>
            </li>
          ))}
        </ul>
        <p className="note assure__note">{a.note}</p>
      </div>
    </section>
  );
}

/** 黑金会籍和企业包岛：深色区块，两栏并列，各有一张图和一句场景。档位、权益和报价没有核实前不写具体内容，只写顾问会说清楚哪些事。 */
export function Members() {
  const { t } = useI18n();
  const m = t.home.members;
  const items = [
    { key: "member" as const, img: img.memberNight, alt: t.img.memberNight, copy: m.member, note: "" },
    { key: "group" as const, img: img.hall, alt: t.img.hall, copy: m.group, note: m.group.note },
  ];
  return (
    <section className="members" id="members" aria-labelledby="mb-h" data-tone="dark">
      <h2 id="mb-h" className="h-section members__h">
        {m.heading}
      </h2>
      {/* 会籍和包岛各有自己的画面和一句场景，两栏并列，谁也不是谁的附属 */}
      <div className="members__grid">
        {items.map((it) => (
          <div key={it.key} className="members__item">
            <Media src={it.img} alt={it.alt} sizes="(min-width: 1320px) 572px, 45vw" className="members__media" />
            <h3 className="members__title">{it.copy.title}</h3>
            <p className="members__scene">{it.copy.scene}</p>
            <p className="members__text">{it.copy.text}</p>
            <MembersActions label={it.copy.action} type={it.key} />
            {it.note && <p className="note note--light">{it.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
