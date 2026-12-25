import type { Dictionary } from "@/dictionaries";

export function SiteFooter({ t }: { t: Dictionary }) {
  return (
    <footer className="flex flex-col gap-6 px-5 py-20 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-28">
      <p className="text-3xl leading-snug font-semibold lg:text-5xl">{t.latest}</p>
      <a
        href="https://www.facebook.com/SETAPLAN.22/"
        className="w-fit border border-ink bg-ink px-6 py-3 text-lg font-medium text-paper hover:bg-paper hover:text-ink"
      >
        {t.follow}
      </a>
    </footer>
  );
}
