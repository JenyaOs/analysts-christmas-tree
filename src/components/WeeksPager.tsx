"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";

export type WeekSlide = {
  week: number;
  title: string;
  count: number;
  node: ReactNode;
};

/**
 * Каталог по неделям: на телефоне — свайп между неделями (scroll-snap),
 * на десктопе — обычная вертикальная лента.
 */
export function WeeksPager({ slides }: { slides: WeekSlide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const scrollTo = useCallback((index: number) => {
    const node = track.current;
    if (!node) return;
    const child = node.children[index] as HTMLElement | undefined;
    if (!child) return;
    node.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
    setActive(index);
  }, []);

  const onScroll = useCallback(() => {
    const node = track.current;
    if (!node) return;
    const index = Math.round(node.scrollLeft / Math.max(1, node.clientWidth));
    setActive(Math.min(slides.length - 1, Math.max(0, index)));
  }, [slides.length]);

  return (
    <div>
      {/* Мобильные индикаторы и стрелки */}
      <div className="mb-2 flex items-center justify-between gap-2 sm:hidden">
        <div className="flex items-center gap-1.5">
          {slides.map((slide, index) => (
            <button
              key={slide.week}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`Неделя ${slide.week}`}
              aria-current={active === index}
              className={`h-1.5 rounded-full transition-all ${
                active === index ? "w-6 bg-lime-400" : "w-1.5 bg-cream-100/25"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-cream-100/45">
          <span>
            Неделя {slides[active]?.week ?? 1} из {slides.length}
          </span>
          <button
            type="button"
            onClick={() => scrollTo(Math.max(0, active - 1))}
            disabled={active === 0}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-cream-100/15 text-cream-100/70 disabled:opacity-30"
            aria-label="Предыдущая неделя"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollTo(Math.min(slides.length - 1, active + 1))}
            disabled={active === slides.length - 1}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-cream-100/15 text-cream-100/70 disabled:opacity-30"
            aria-label="Следующая неделя"
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        className="-mx-3 flex snap-x snap-mandatory overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:block sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {slides.map((slide) => (
          <section
            key={slide.week}
            className="w-full min-w-full shrink-0 snap-center pr-3 sm:mb-5 sm:min-w-0 sm:pr-0"
          >
            <div className="mb-2 flex flex-wrap items-baseline gap-2 sm:mb-3">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-gold-300">Неделя {slide.week}</h2>
              <span className="text-xs text-cream-100/45">{slide.title}</span>
              <span className="ml-auto text-[10px] text-cream-100/35 sm:hidden">{slide.count} заданий</span>
            </div>
            {slide.node}
          </section>
        ))}
      </div>

      <p className="mt-1 text-center text-[10px] text-cream-100/30 sm:hidden">Свайп влево / вправо — недели</p>
    </div>
  );
}
