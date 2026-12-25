"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Fades a picture in once, when it is on screen and loaded. Without JavaScript
 * or with reduced motion it is simply there (see .fade-in in globals.css).
 */
export function FadeInImage({ alt, delay = 0, ...props }: ImageProps & { delay?: number }) {
  const image = useRef<HTMLImageElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const show = () => active && setShown(true);
        image.current!.decode().then(show, show);
      },
      { threshold: 0.15 },
    );
    observer.observe(image.current!);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  return (
    <Image
      {...props}
      ref={image}
      alt={alt}
      className="fade-in h-auto w-full"
      data-shown={shown}
      style={{ transitionDelay: `${delay}ms` }}
    />
  );
}
