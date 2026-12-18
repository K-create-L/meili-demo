import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { metaFor } from "@/lib/meta";
import { LegalPage } from "@/components/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  return metaFor(lang as Locale, "privacy", "/privacy");
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = (await params) as { lang: Locale };
  return <LegalPage lang={lang} doc="privacy" />;
}
