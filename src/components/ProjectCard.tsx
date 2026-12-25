import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Locale } from "@/dictionaries";
import { formatDate, type Project } from "@/projects";

export function ProjectCard({ project, lang, eager }: { project: Project; lang: Locale; eager?: boolean }) {
  return (
    <Link
      href={`/${lang}/projects/${project.slug}`}
      className="group grid gap-5 lg:grid-cols-[1fr_2fr] lg:items-end lg:gap-10"
    >
      <div className="max-lg:order-2">
        <h2 className="text-3xl leading-tight font-semibold decoration-2 underline-offset-8 group-hover:underline lg:text-5xl">
          {project.title}
        </h2>
        <p className="mt-3 text-lg">
          {project.type[lang]}
          <br />
          {formatDate(project.date, lang)}
        </p>
      </div>
      {/* Same name on the project page, so the picture travels there on click */}
      <ViewTransition name={`cover-${project.slug}`}>
        <Image
          src={project.cover.src}
          alt={project.cover.alt[lang]}
          sizes="(min-width: 1024px) 66vw, 100vw"
          loading={eager ? "eager" : "lazy"}
          placeholder="blur"
          className="h-auto w-full"
        />
      </ViewTransition>
    </Link>
  );
}
