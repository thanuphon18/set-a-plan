import Link from "next/link";
import type { Dictionary, Locale } from "@/dictionaries";

/** Header for every page except home, whose header is part of the scroll scene. */
export function SiteHeader({ t, lang, path }: { t: Dictionary; lang: Locale; path: string }) {
  const other = lang === "th" ? "en" : "th";
  return (
    <header className="flex items-start justify-between px-5 py-5 lg:px-10">
      <Link href={`/${lang}`} aria-label={t.home}>
        <span className="logo logo-mark w-11 lg:w-14" />
      </Link>
      <nav className="flex gap-4 sm:gap-6">
        <Link href={`/${lang}/projects`} className="link">
          {t.projects}
        </Link>
        <a href={`/${other}${path}`} hrefLang={other} lang={other} className="link">
          {t.otherLanguage}
        </a>
      </nav>
    </header>
  );
}
