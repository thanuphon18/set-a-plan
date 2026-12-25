import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/ProjectCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { alternates, getDictionary, hasLocale } from "@/dictionaries";
import { getProjects } from "@/projects";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { title: getDictionary(lang).projects, alternates: alternates(lang, "/projects") };
}

export default async function Projects({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const projects = await getProjects();

  return (
    <>
      <SiteHeader t={t} lang={lang} path="/projects" />
      <main className="px-5 pt-8 lg:px-10">
        <h1 className="mb-10 text-lg">{t.projects}</h1>
        <div className="grid gap-20 lg:gap-32">
          {projects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} lang={lang} eager={i === 0} />
          ))}
        </div>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
