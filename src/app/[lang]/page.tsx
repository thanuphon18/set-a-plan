import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanScene } from "@/components/plan-scene/PlanScene";
import { ProjectCard } from "@/components/ProjectCard";
import { SiteFooter } from "@/components/SiteFooter";
import { alternates, getDictionary, hasLocale } from "@/dictionaries";
import { getProjects } from "@/projects";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { alternates: alternates(lang) };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const latest = (await getProjects()).slice(0, 4);

  return (
    <>
      <main>
        <PlanScene t={t} lang={lang} />
        <section id="after" className="px-5 pt-20 lg:px-10 lg:pt-28">
          <div className="grid gap-20 lg:gap-32">
            {latest.map((project) => (
              <ProjectCard key={project.slug} project={project} lang={lang} />
            ))}
          </div>
          <Link href={`/${lang}/projects`} className="link mt-10 inline-block text-lg">
            {t.allProjects}
          </Link>
        </section>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
