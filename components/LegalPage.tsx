import { getDict } from "@/lib/dict";
import { getLegal } from "@/lib/legal";
import type { LegalKey } from "@/lib/data";
import type { Locale } from "@/lib/i18n";
import { PageHead } from "./PageHead";
import { ConsentPrefs } from "./Consent";

/** 四个法律页共用：草稿提示、更新日期、目录、正文；Cookie 说明页另有存储清单和偏好开关。 */
export function LegalPage({ lang, doc }: { lang: Locale; doc: LegalKey }) {
  const t = getDict(lang);
  const L = getLegal(lang);
  const d = L[doc];
  return (
    <div className="page legal">
      <PageHead lang={lang} t={t} title={t.legal[doc]} lead={d.intro} tag={t.legal.draft}>
        <p className="note">{t.legal.updated}</p>
      </PageHead>
      <div className="legal__draft" role="note">
        {t.legal.draftText}
      </div>
      <div className="legal__body">
        <nav className="legal__toc" aria-label={t.legal.toc}>
          <p className="legal__toc-h" aria-hidden="true">
            {t.legal.toc}
          </p>
          <ol>
            {"table" in d && (
              <li>
                <a href="#storage">{d.table.caption}</a>
              </li>
            )}
            {d.sections.map((s, i) => (
              <li key={s.h}>
                <a href={`#s${i + 1}`}>{s.h}</a>
              </li>
            ))}
            {"prefsH" in d && (
              <li>
                <a href="#prefs">{d.prefsH}</a>
              </li>
            )}
          </ol>
        </nav>
        <div className="legal__text">
          {"table" in d && (
            <section id="storage" className="legal__sec" aria-labelledby="storage-h">
              <h2 id="storage-h">{d.table.caption}</h2>
              <div className="tablewrap" tabIndex={0} role="region" aria-labelledby="storage-h">
                <table className="stable">
                  <thead>
                    <tr>
                      {d.table.cols.map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {d.table.rows.map((r) => (
                      <tr key={r[0]}>
                        <th scope="row">
                          <code>{r[0]}</code>
                        </th>
                        {r.slice(1).map((c, i) => (
                          <td key={i}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {d.sections.map((s, i) => (
            <section key={s.h} id={`s${i + 1}`} className="legal__sec" aria-labelledby={`s${i + 1}-h`}>
              <h2 id={`s${i + 1}-h`}>{s.h}</h2>
              {s.p.filter(Boolean).map((p) => (
                <p key={p}>{p}</p>
              ))}
              {s.list.length > 0 && (
                <ul>
                  {s.list.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          {"prefsH" in d && (
            <section id="prefs" className="legal__sec" aria-labelledby="prefs-h">
              <h2 id="prefs-h">{d.prefsH}</h2>
              <ConsentPrefs />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
