"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type Slide = { url: string; alt: string; caption: string };

const INTERVAL = 5500;

/**
 * Crossfading photo slideshow with a slow zoom on the active slide.
 * Pauses on hover/focus and stays still for visitors who prefer reduced motion.
 */
export function HeroSlideshow({ slides, className = "" }: { slides: Slide[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || reduced || slides.length < 2) return;
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, reduced, go, slides.length]);

  if (!slides.length) return null;

  return (
    <div
      className={`group overflow-hidden ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Our models and campaigns"
    >
      {slides.map((s, i) => (
        <div
          key={s.url}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== index}
        >
          <Image
            src={s.url}
            alt={s.alt}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover object-top ${i === index && !reduced ? "animate-kenburns" : ""}`}
          />
        </div>
      ))}

      {/* Caption, counter and controls */}
      <div className="absolute right-4 bottom-6 left-4 z-10 flex items-end justify-end gap-6 text-white sm:right-8 sm:bottom-10 sm:left-auto">
        <div className="hidden text-right sm:block">
          <p className="text-[0.65rem] tracking-[0.3em] uppercase opacity-80" aria-live="polite">
            {slides[index].caption}
          </p>
          <div className="mt-3 flex w-56 gap-1">
            {slides.map((s, i) => (
              <button
                key={s.url}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${s.caption}`}
                aria-current={i === index}
                className="relative h-px flex-1 bg-white/35 py-2 bg-clip-content"
              >
                <span
                  key={i === index ? `on-${index}` : "off"}
                  className={`absolute top-2 left-0 h-px bg-white ${
                    i < index ? "w-full" : i === index ? (paused || reduced ? "w-full" : "animate-progress") : "w-0"
                  }`}
                  style={i === index ? { animationDuration: `${INTERVAL}ms` } : undefined}
                />
              </button>
            ))}
          </div>
        </div>
        <p className="font-display text-sm tabular-nums">
          {String(index + 1).padStart(2, "0")} <span className="opacity-60">/ {String(slides.length).padStart(2, "0")}</span>
        </p>
        <div className="flex gap-px">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="grid size-10 place-items-center border border-white/40 text-lg transition hover:bg-white hover:text-foreground"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="grid size-10 place-items-center border border-white/40 text-lg transition hover:bg-white hover:text-foreground"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
