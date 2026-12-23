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
            sizes="(min-width: 1024px) 40vw, 100vw"
            className={`object-cover object-top ${i === index && !reduced ? "animate-kenburns" : ""}`}
          />
        </div>
      ))}

      {/* Caption and controls (frame view only; on phones the text sits on top) */}
      <div className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/75 to-transparent p-5 pt-16 lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent" aria-live="polite">
          {slides[index].caption}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.url}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${s.caption}`}
                aria-current={i === index}
                className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/30"
              >
                <span
                  key={i === index ? `on-${index}` : "off"}
                  className={`absolute inset-y-0 left-0 rounded-full bg-accent ${
                    i < index ? "w-full" : i === index ? (paused || reduced ? "w-full" : "animate-progress") : "w-0"
                  }`}
                  style={i === index ? { animationDuration: `${INTERVAL}ms` } : undefined}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition hover:bg-accent hover:text-foreground"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition hover:bg-accent hover:text-foreground"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
