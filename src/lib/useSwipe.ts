"use client";

import { useCallback, useRef } from "react";

export type SwipeHandlers = {
  onTouchStart: (event: React.TouchEvent) => void;
  onTouchEnd: (event: React.TouchEvent) => void;
};

type Options = {
  /** Минимальная длина горизонтального жеста, px. */
  threshold?: number;
  /** Максимальная длительность жеста, мс. */
  maxDuration?: number;
  /** Не перехватывать свайп, начатый на интерактивных элементах. */
  ignoreSelector?: string;
  enabled?: boolean;
};

const DEFAULT_IGNORE = "form, input, textarea, select, button, a, label, [role='slider'], [data-no-swipe]";

/**
 * Горизонтальный свайп для мобильных: не мешает вертикальному скроллу
 * и игнорирует жесты, начатые на полях формы и кнопках.
 */
export function useSwipe(onSwipe: (direction: 1 | -1) => void, options: Options = {}): SwipeHandlers {
  const {
    threshold = 58,
    maxDuration = 900,
    ignoreSelector = DEFAULT_IGNORE,
    enabled = true,
  } = options;
  const start = useRef<{ x: number; y: number; at: number } | null>(null);

  const onTouchStart = useCallback(
    (event: React.TouchEvent) => {
      if (!enabled) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest(ignoreSelector)) {
        start.current = null;
        return;
      }
      const touch = event.touches[0];
      start.current = { x: touch.clientX, y: touch.clientY, at: Date.now() };
    },
    [enabled, ignoreSelector],
  );

  const onTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      const fast = Date.now() - from.at < maxDuration;
      const horizontal = Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.35;
      if (!fast || !horizontal) return;
      onSwipe(dx < 0 ? 1 : -1);
    },
    [maxDuration, onSwipe, threshold],
  );

  return { onTouchStart, onTouchEnd };
}
