import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlanScene } from "@/components/plan-scene/PlanScene";
import { getDictionary, hasLocale } from "@/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: { canonical: `/${lang}`, languages: { th: "/th", en: "/en" } } };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <main>
        <PlanScene t={t} lang={lang} />
      </main>
      <footer
        id="after"
        className="flex flex-col gap-6 px-5 py-20 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-28"
      >
        <p className="text-3xl leading-snug font-semibold lg:text-5xl">{t.latest}</p>
        <a
          href="https://www.facebook.com/SETAPLAN.22/"
          className="w-fit border border-ink bg-ink px-6 py-3 text-lg font-medium text-paper hover:bg-paper hover:text-ink"
        >
          {t.follow}
        </a>
      </footer>
    </>
  );
}
