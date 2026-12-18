import type { Metadata } from "next";
import { getDict } from "@/lib/dict";
import { gallery } from "@/lib/data";
import type { Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { PageHead } from "@/components/PageHead";
import { Gallery } from "@/components/Bits";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "gallery", "/gallery");
}

export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  const { lang } = (await params) as { lang: Locale };
  const t = getDict(lang);
  return (
    <div className="page">
      <PageHead lang={lang} t={t} title={t.gallery.title} lead={t.gallery.lead} />
      <section className="psec" aria-label={t.gallery.title}>
        <Gallery items={gallery} />
      </section>
    </div>
  );
}
