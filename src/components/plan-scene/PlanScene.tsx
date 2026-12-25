"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Link from "next/link";
import { useRef } from "react";
import type { Dictionary, Locale } from "@/dictionaries";
import { draw, type Pointer, type SceneState } from "./draw";
import { FinalImage } from "./FinalImage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PlanScene({ t, lang }: { t: Dictionary; lang: Locale }) {
  const other = lang === "th" ? "en" : "th";
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = canvas.current!;
      const box = stage.current!;
      const ctx = el.getContext("2d")!;
      const font = getComputedStyle(box).fontFamily;
      const state: SceneState = { intro: 0, iso: 0, shade: 0, front: 0 };
      let pointer: Pointer = null;
      let dirty = true;
      let w = 0;
      let h = 0;

      const invalidate = () => {
        dirty = true;
      };
      const resize = () => {
        w = el.clientWidth;
        h = el.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw(ctx, w, h, state, pointer, font);
      };
      const render = () => {
        if (!dirty) return;
        dirty = false;
        draw(ctx, w, h, state, pointer, font);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      gsap.ticker.add(render);
      document.fonts.ready.then(invalidate);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
        invalidate();
      };
      const onLeave = () => {
        pointer = null;
        invalidate();
      };
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerleave", onLeave);

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        state.intro = 1;
        invalidate();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lenis = new Lenis({ anchors: true });
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);

        const intro = gsap.to(state, {
          intro: 1,
          duration: 1.4,
          ease: "none",
          onUpdate: invalidate,
        });
        // Any interaction finishes the intro at once
        const skip = contextSafe!(() => intro.progress(1));
        const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
        events.forEach((n) => window.addEventListener(n, skip, { once: true, passive: true }));

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: invalidate,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.3,
          },
        });
        tl.to(".caption-1", { autoAlpha: 0, y: -24, duration: 0.8 }, 0.3)
          .to(".header-name", { autoAlpha: 0, duration: 0.4 }, 0.7)
          .fromTo(".header-mark", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 1.1)
          .to(state, { iso: 1, duration: 3.6, ease: "sine.inOut" }, 0.4)
          .fromTo(".caption-2", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 2.2)
          .to(state, { shade: 1, duration: 1.8 }, 3.6)
          .to(".caption-2", { autoAlpha: 0, y: -24, duration: 0.6 }, 5.8)
          .to(state, { front: 1, duration: 2.6, ease: "sine.inOut" }, 6)
          .fromTo(
            ".final",
            { clipPath: "inset(50% 15% 50% 15%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "power1.inOut" },
            8.6,
          )
          .to(".site-header", { color: "#ffffff", duration: 0.3 }, 9.9)
          .fromTo(".caption-3", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 10.2)
          .to({}, { duration: 0.4 });

        return () => {
          events.forEach((n) => window.removeEventListener(n, skip));
          gsap.ticker.remove(raf);
          lenis.destroy();
        };
      });

      return () => {
        mm.revert();
        observer.disconnect();
        gsap.ticker.remove(render);
        box.removeEventListener("pointermove", onMove);
        box.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="scene">
      <div ref={stage} className="stage">
        <canvas
          ref={canvas}
          className="plan-canvas"
          role="img"
          aria-label={t.planLabel}
        />

        <div className="caption-1 caption">
          <h1>
            <span role="img" aria-label="Set A Plan" className="logo w-[clamp(8.5rem,17vw,17rem)]" />
          </h1>
          <p className="mt-5 text-lg leading-relaxed lg:text-xl">
            {t.intro}
          </p>
        </div>

        <div className="caption-2 caption motion-only">
          <p className="text-3xl leading-snug font-semibold lg:text-5xl">{t.buildTitle}</p>
          <p className="mt-2 text-lg">{t.buildText}</p>
        </div>

        <div className="final">
          <FinalImage alt={t.finalAlt} />
          <div className="caption-3 caption text-white">
            <p className="text-3xl leading-snug font-medium lg:text-5xl">{t.finalTitle}</p>
            <p className="mt-2 text-base text-white/80">{t.finalNote}</p>
          </div>
        </div>

        <header className="site-header">
          <div className="relative">
            <span className="header-name font-semibold">
              Set.A.Plan<span className="max-sm:hidden"> Design Studio</span>
            </span>
            {/* Takes over from the name once the large logo has scrolled away */}
            <span aria-hidden className="header-mark logo logo-mark" />
          </div>
          <nav className="flex gap-4 sm:gap-6">
            <a href="#after" className="motion-only link">
              <span className="max-sm:hidden">{t.skip}</span>
              <span className="sm:hidden">{t.skipShort}</span>
            </a>
            <Link href={`/${lang}/projects`} className="link">
              {t.projects}
            </Link>
            <a href={`/${other}`} hrefLang={other} lang={other} className="link">
              {t.otherLanguage}
            </a>
          </nav>
        </header>
      </div>
    </section>
  );
}
