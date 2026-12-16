import { assurance, members } from "@/lib/content";
import { img } from "@/lib/images";
import { Media } from "./Media";
import { MembersActions } from "./MembersActions";

/**
 * 四项建造上的重资产：左边钉住一张铁木栈道的近景，铁木用量排成大字；右边四行，每行写成一件住客用得上的事。
 * 工程术语放在注释里，正文只写身体感受（PRODUCT.md「讲体验，不讲工程」）。
 */
export function Assurance() {
  const f = assurance.figure;
  return (
    <section className="assure" id="assurance" aria-labelledby="as-h">
      <div className="assure__visual">
        <Media src={img.assure} alt={assurance.alt} sizes="(min-width: 1024px) 520px, 90vw" className="assure__media" />
        <div className="assure__shade" />
        <div className="assure__fig">
          <p className="assure__num">
            <span className="assure__pre">逾</span>
            {f.value}
            <span className="assure__unit">{f.unit}</span>
          </p>
          <p className="assure__cap">{f.caption}</p>
        </div>
      </div>
      <div className="assure__body">
        <h2 id="as-h" className="h-section">
          {assurance.heading}
        </h2>
        <p className="assure__lead">{assurance.text}</p>
        <ul className="assure__list" data-reveal>
          {assurance.items.map((it, i) => (
            <li key={it.title} className="assure__item" style={{ ["--i" as string]: i }}>
              <h3 className="assure__title">{it.title}</h3>
              <p className="assure__text">{it.text}</p>
            </li>
          ))}
        </ul>
        <p className="note assure__note">{assurance.note}</p>
      </div>
    </section>
  );
}

/** 黑金会籍和企业包岛：深色区块，两栏并列，各有一张图和一句场景。档位、权益和报价没有核实前不写具体内容，只写顾问会说清楚哪些事。 */
export function Members() {
  return (
    <section className="members" id="members" aria-labelledby="mb-h" data-tone="dark">
      <h2 id="mb-h" className="h-section members__h">
        {members.heading}
      </h2>
      {/* 会籍和包岛各有自己的画面和一句场景，两栏并列，谁也不是谁的附属 */}
      <div className="members__grid">
        {members.items.map((m) => (
          <div key={m.title} className="members__item">
            <Media src={img[m.img as "memberNight" | "hall"]} alt={m.alt} sizes="(min-width: 1320px) 572px, 45vw" className="members__media" />
            <h3 className="members__title">{m.title}</h3>
            <p className="members__scene">{m.scene}</p>
            <p className="members__text">{m.text}</p>
            <MembersActions label={m.action} type={m.type} />
            {"note" in m && m.note && <p className="note note--light">{m.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
