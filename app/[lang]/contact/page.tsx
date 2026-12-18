import type { Metadata } from "next";
import { getDict } from "@/lib/dict";
import type { Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { AskButton, FaqBrowser } from "@/components/Bits";
import { Pending } from "@/components/Closing";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "contact", "/contact");
}

/**
 * 联系：联系方式只有一套（等酒店统一口径后填进来，现在用批注占位，不写任何一个没核实的号码）；
 * 询单和联系表单合成一张；常见问题带答案、能搜索、能把问题写进询单。
 */
export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  const C = t.contact;
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={C.title} lead={C.lead}>
        <div className="actions">
          <AskButton label={t.ui.start} />
        </div>
      </PageHead>

      <section className="psec split" aria-labelledby="ch-h">
        <div>
          <h2 id="ch-h" className="psec__h">
            {C.channelsH}
          </h2>
          <dl className="policy">
            {C.channels.map((k) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <Pending />
                </dd>
              </div>
            ))}
            <div>
              <dt>{t.location.addressH}</dt>
              <dd lang="en">{t.location.address}</dd>
            </div>
            <div>
              <dt>{C.replyH}</dt>
              <dd>
                <Pending />
              </dd>
            </div>
          </dl>
        </div>
        <div className="callout">
          <h2 className="psec__h">{C.inquiryH}</h2>
          <p className="psec__text">{C.inquiryText}</p>
          <AskButton variant="light" label={t.ui.start} />
        </div>
      </section>

      <section className="psec" id="faq" aria-labelledby="faq-h">
        <h2 id="faq-h" className="psec__h">
          {C.faqH}
        </h2>
        <FaqBrowser cats={C.faq} />
        <p className="note">{C.faqSource}</p>
      </section>
    </div>
  );
}
