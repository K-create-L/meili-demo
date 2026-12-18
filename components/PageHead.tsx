import Link from "next/link";
import type { Dict } from "@/lib/dict/zh";
import { href, type Locale } from "@/lib/i18n";

/** 子页面的页头：面包屑、标题、引言。服务端组件，文案由页面传进来。 */
export function PageHead({
  lang,
  t,
  title,
  lead,
  crumbs = [],
  children,
  tag,
}: {
  lang: Locale;
  t: Dict;
  title: string;
  lead?: string;
  crumbs?: { label: string; to: string }[];
  children?: React.ReactNode;
  tag?: string;
}) {
  return (
    <header className="phead">
      <nav className="crumbs" aria-label={t.ui.crumbs}>
        <ol>
          <li>
            <Link href={href(lang)}>{t.ui.home}</Link>
          </li>
          {crumbs.map((c) => (
            <li key={c.to}>
              <Link href={href(lang, c.to)}>{c.label}</Link>
            </li>
          ))}
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <h1 className="phead__title">
        {title}
        {tag && <span className="tag phead__tag">{tag}</span>}
      </h1>
      {lead && <p className="phead__lead">{lead}</p>}
      {children}
    </header>
  );
}

/** 待核对的版位用这枚批注；地址带 ?public 时隐藏。 */
export function Verify({ t }: { t: Dict }) {
  return <span className="pending">{t.ui.verify}</span>;
}
