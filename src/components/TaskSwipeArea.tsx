"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSwipe } from "@/lib/useSwipe";

type Neighbour = { number: number; slug: string; title: string } | null;

/**
 * Оборачивает страницу задания и добавляет листание свайпом влево/вправо
 * между заданиями. Жесты внутри форм и на кнопках игнорируются.
 */
export function TaskSwipeArea({
  previous,
  next,
  children,
}: {
  previous: Neighbour;
  next: Neighbour;
  children: ReactNode;
}) {
  const router = useRouter();
  const [toast, setToast] = useState<Neighbour>(null);
  const [fading, setFading] = useState<1 | -1 | null>(null);
  const timer = useRef<number | null>(null);

  const go = (direction: 1 | -1) => {
    const target = direction === 1 ? next : previous;
    if (!target) {
      setToast(direction === 1 ? null : null);
      setFading(direction);
      window.setTimeout(() => setFading(null), 220);
      return;
    }
    setFading(direction);
    setToast(target);
    router.push(`/tasks/${target.slug}`);
  };

  const handlers = useSwipe(go);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.key === "ArrowRight" && (event.metaKey || event.altKey)) go(1);
      if (event.key === "ArrowLeft" && (event.metaKey || event.altKey)) go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!toast) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2400);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [toast]);

  return (
    <div
      {...handlers}
      className={`relative transition-opacity duration-200 ${fading ? "opacity-70" : "opacity-100"}`}
    >
      {children}

      {/* Плавающие стрелки — альтернатива свайпу */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 sm:hidden">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-cream-100/15 bg-pine-950/90 px-2 py-1.5 text-[11px] text-cream-100/70 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur">
          {previous ? (
            <Link
              href={`/tasks/${previous.slug}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-100/15 text-sm text-cream-100/80 active:scale-95"
              aria-label={`Предыдущее задание №${previous.number}`}
            >
              ←
            </Link>
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-100/8 text-sm text-cream-100/25">
              ←
            </span>
          )}
          <span className="px-1 text-[10px] uppercase tracking-[0.1em] text-cream-100/40">свайп</span>
          {next ? (
            <Link
              href={`/tasks/${next.slug}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-100/15 text-sm text-cream-100/80 active:scale-95"
              aria-label={`Следующее задание №${next.number}`}
            >
              →
            </Link>
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-100/8 text-sm text-cream-100/25">
              →
            </span>
          )}
        </div>
      </div>

      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center px-4">
          <div className="animate-rise rounded-full border border-lime-400/40 bg-pine-900/95 px-3.5 py-2 text-[11px] font-semibold text-lime-300 shadow-lg backdrop-blur">
            Задание №{toast.number} · {toast.title.length > 34 ? `${toast.title.slice(0, 34)}…` : toast.title}
          </div>
        </div>
      ) : null}

      <p className="mt-2 hidden text-center text-[10px] text-cream-100/30 sm:block">
        Свайп влево / вправо — другие задания · ⌥/⌘ + ← → с клавиатуры
      </p>
    </div>
  );
}
