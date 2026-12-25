import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanScene } from "@/components/plan-scene/PlanScene";
import { ProjectTimeline } from "@/components/ProjectTimeline";
import { SiteFooter } from "@/components/SiteFooter";
import { alternates, getDictionary, hasLocale } from "@/dictionaries";
import { dateParts, getProjects } from "@/projects";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { alternates: alternates(lang) };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const items = (await getProjects()).slice(0, 6).map((project) => ({
    slug: project.slug,
    href: `/${lang}/projects/${project.slug}`,
    title: project.title,
    type: project.type[lang],
    date: project.date,
    ...dateParts(project.date, lang),
    cover: project.cover.src,
    alt: project.cover.alt[lang],
  }));

  return (
    <>
      <main>
        <PlanScene t={t} lang={lang} />
        <ProjectTimeline title={t.latestProjects} items={items}>
          <Link href={`/${lang}/projects`} className="link text-lg">
            {t.allProjects}
          </Link>
        </ProjectTimeline>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
