"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { markAnswerViewed } from "@/lib/viewed";

/**
 * Отмечает ответ просмотренным, когда карточка реально появилась на экране
 * (1 секунда видимости) — так работает фильтр «скрыть просмотренные».
 */
export function ViewTracker({ id, children }: { id: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (timer.current === null) {
              timer.current = window.setTimeout(() => {
                markAnswerViewed(id);
                timer.current = null;
              }, 1000);
            }
          } else if (timer.current !== null) {
            window.clearTimeout(timer.current);
            timer.current = null;
          }
        }
      },
      { threshold: 0.55 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [id]);

  return <div ref={ref}>{children}</div>;
}
