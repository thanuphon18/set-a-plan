import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { FadeInImage } from "@/components/FadeInImage";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { alternates, getDictionary, hasLocale } from "@/dictionaries";
import { formatDate, getProject, getProjects, type Picture } from "@/projects";

type Props = PageProps<"/[lang]/projects/[slug]">;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

async function load(params: Props["params"]) {
  const { lang, slug } = await params;
  const project = await getProject(slug);
  if (!hasLocale(lang) || !project) notFound();
  return { lang, project };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, project } = await load(params);
  const { src, width, height } = project.cover.src;
  return {
    title: project.title,
    description: project.description[lang],
    alternates: alternates(lang, `/projects/${project.slug}`),
    openGraph: { images: [{ url: src, width, height, alt: project.cover.alt[lang] }] },
  };
}

const ratio = ({ src }: Picture) => src.width / src.height;

export default async function ProjectPage({ params }: Props) {
  const { lang, project } = await load(params);
  const t = getDictionary(lang);
  const facts = [
    [t.scope, project.type[lang]],
    [t.date, formatDate(project.date, lang)],
    [t.location, project.location?.[lang]],
    [t.area, project.areaSqm && `${project.areaSqm} ${t.sqm}`],
    [t.imagery, project.imagery[lang]],
  ].filter(([, value]) => value);

  return (
    <>
      <SiteHeader t={t} lang={lang} path={`/projects/${project.slug}`} />
      <main className="px-5 pt-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-10">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <h1 className="text-4xl leading-tight font-semibold lg:text-6xl">{project.title}</h1>
              <p className="mt-5 max-w-[36ch] text-lg leading-relaxed">{project.description[lang]}</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-ink/65">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ViewTransition name={`cover-${project.slug}`}>
            <Image
              src={project.cover.src}
              alt={project.cover.alt[lang]}
              sizes="(min-width: 1024px) 66vw, 100vw"
              loading="eager"
              placeholder="blur"
              className="h-auto w-full max-lg:-order-1"
            />
          </ViewTransition>
        </div>

        <div className="mt-10 grid gap-5 lg:gap-10">
          {project.rows.map((row) => {
            const total = row.reduce((sum, picture) => sum + ratio(picture), 0);
            return (
              <div key={row[0].src.src} className="flex gap-5 max-lg:flex-col lg:gap-10">
                {row.map((picture, i) => (
                  // Growing by aspect ratio gives every picture in the row the same height
                  <div key={picture.src.src} className="lg:min-w-0" style={{ flex: `${ratio(picture)} 1 0%` }}>
                    <FadeInImage
                      src={picture.src}
                      alt={picture.alt[lang]}
                      sizes={`(min-width: 1024px) ${Math.ceil((ratio(picture) / total) * 100)}vw, 100vw`}
                      delay={i * 120}
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
