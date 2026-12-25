"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type TimelineItem = {
  slug: string;
  href: string;
  title: string;
  type: string;
  /** YYYY-MM */
  date: string;
  month: string;
  year: string;
  cover: StaticImageData;
  alt: string;
};

/**
 * Projects along a dimension line, newest first. The line is drawn by
 * scrolling; on wide screens the date stays beside it and rolls to the
 * project being looked at.
 */
export function ProjectTimeline({
  title,
  items,
  children,
}: {
  title: string;
  items: TimelineItem[];
  /** Shown at the end of the line */
  children: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const entries = gsap.utils.toArray<HTMLElement>(".timeline-entry");
      entries.forEach((entry, i) => {
        ScrollTrigger.create({
          trigger: entry,
          start: "top 55%",
          onEnter: () => setActive(i),
          onLeaveBack: () => setActive(Math.max(0, i - 1)),
        });
      });

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".timeline-line", {
          scaleY: 0,
          ease: "none",
          scrollTrigger: { trigger: ".timeline-list", start: "top 65%", end: "bottom 65%", scrub: 0.3 },
        });
        entries.forEach((entry) => {
          const q = gsap.utils.selector(entry);
          gsap
            .timeline({ scrollTrigger: { trigger: entry, start: "top 65%", once: true } })
            .from(q(".timeline-tick"), { scale: 0, duration: 0.4, ease: "back.out(2.5)" })
            .from(q(".timeline-cover"), { autoAlpha: 0, y: 48, duration: 1, ease: "power3.out" }, 0.05)
            .from(q(".timeline-text"), { autoAlpha: 0, y: 20, duration: 0.7, ease: "power3.out" }, 0.35);
          // The picture drifts slowly inside its frame
          gsap.fromTo(
            q(".timeline-cover img"),
            { yPercent: -4, scale: 1.09 },
            {
              yPercent: 4,
              scale: 1.09,
              ease: "none",
              scrollTrigger: { trigger: entry, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="after" className="px-5 pt-20 lg:px-10 lg:pt-32">
      <h2 className="mb-12 text-lg lg:mb-16">{title}</h2>
      <div className="grid lg:grid-cols-[2fr_5fr] lg:gap-10">
        <div aria-hidden className="sticky top-[22vh] h-fit max-lg:hidden">
          <Roll values={items.map((item) => item.month)} active={active} className="text-6xl font-semibold xl:text-7xl" />
          <Roll values={items.map((item) => item.year)} active={active} className="text-3xl" />
        </div>

        <ol className="timeline-list relative grid gap-20 pl-9 lg:gap-36 lg:pl-20">
          <li aria-hidden className="absolute inset-y-0 left-1 w-px bg-ink/15 lg:left-2">
            <span className="timeline-line absolute inset-0 origin-top bg-ink" />
          </li>
          {items.map((item) => (
            <li key={item.slug} className="timeline-entry relative">
              <Tick />
              <time dateTime={item.date} className="mb-4 block text-2xl leading-none font-semibold lg:sr-only">
                {item.month} {item.year}
              </time>
              <Link href={item.href} className="group block">
                {/* Same name on the project page, so the picture travels there on click */}
                <ViewTransition name={`cover-${item.slug}`}>
                  <div className="timeline-cover aspect-3/2 overflow-hidden">
                    <Image
                      src={item.cover}
                      alt={item.alt}
                      sizes="(min-width: 1024px) 66vw, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </ViewTransition>
                <div className="timeline-text mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                  <h3 className="text-3xl leading-tight font-semibold decoration-2 underline-offset-8 group-hover:underline lg:text-5xl">
                    {item.title}
                  </h3>
                  <p className="text-lg">{item.type}</p>
                </div>
              </Link>
            </li>
          ))}
          <li className="relative">
            <Tick />
            {children}
          </li>
        </ol>
      </div>
    </section>
  );
}

/** The slash that ends a dimension on a drawing, centred on the line. */
function Tick() {
  return (
    <span aria-hidden className="absolute top-3 -left-8 lg:-left-18">
      <span className="timeline-tick absolute -top-px -left-2.5 block h-0.5 w-5 -rotate-45 bg-ink lg:-left-3.5 lg:w-7" />
    </span>
  );
}

/** Rolls between values; a value repeated by the next item stays still. */
function Roll({ values, active, className }: { values: string[]; active: number; className: string }) {
  const steps = values.filter((value, i) => value !== values[i - 1]);
  const index = values.slice(1, active + 1).filter((value, i) => value !== values[i]).length;
  return (
    <div className={`h-[1.6em] overflow-hidden leading-[1.6] ${className}`}>
      <div
        className="transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(${-index * 1.6}em)` }}
      >
        {steps.map((value, i) => (
          <div key={i}>{value}</div>
        ))}
      </div>
    </div>
  );
}
