import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { LegalPage } from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/cookies">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "cookies", "/cookies");
}

export default async function Page({ params }: PageProps<"/[lang]/cookies">) {
  const { lang } = (await params) as { lang: Locale };
  return <LegalPage lang={lang} doc="cookies" />;
}
