"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "elka_viewed_answers_v1";
const HIDE_KEY = "elka_hide_viewed_v1";
const EVENT = "elka-viewed-change";
const HIDE_EVENT = "elka-hide-viewed-change";

let cache: Set<number> | null = null;

function readStorage(): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((value): value is number => typeof value === "number"));
  } catch {
    return new Set();
  }
}

function getCache(): Set<number> {
  if (!cache) cache = readStorage();
  return cache;
}

function persist(next: Set<number>) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...next].slice(-500)));
  } catch {
    // приватный режим — просто игнорируем
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  const handler = () => callback();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function getSnapshot(): string {
  return [...getCache()].sort((a, b) => a - b).join(",");
}

function getServerSnapshot(): string {
  return "";
}

/** Помечает ответ как просмотренный (идемпотентно). */
export function markAnswerViewed(id: number) {
  if (typeof window === "undefined") return;
  const current = getCache();
  if (current.has(id)) return;
  const next = new Set(current);
  next.add(id);
  persist(next);
}

export function clearViewedAnswers() {
  if (typeof window === "undefined") return;
  persist(new Set());
}

/** Множество просмотренных ответов с реактивным обновлением. */
export function useViewedAnswers(): { viewed: Set<number>; markViewed: (id: number) => void; clear: () => void } {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const viewed = useMemo(
    () => new Set(snapshot ? snapshot.split(",").filter(Boolean).map(Number) : []),
    [snapshot],
  );
  const markViewed = useCallback((id: number) => markAnswerViewed(id), []);
  return { viewed, markViewed, clear: clearViewedAnswers };
}

export function useHideViewedPreference(): [boolean, (value: boolean) => void] {
  const snapshot = useSyncExternalStore(
    subscribeHidden,
    () => (typeof window === "undefined" ? "0" : window.localStorage.getItem(HIDE_KEY) ?? "0"),
    () => "0",
  );
  const setValue = useCallback((value: boolean) => {
    try {
      window.localStorage.setItem(HIDE_KEY, value ? "1" : "0");
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(HIDE_EVENT));
  }, []);
  return [snapshot === "1", setValue];
}


function subscribeHidden(callback: () => void) {
  const handler = () => callback();
  window.addEventListener(EVENT, handler);
  window.addEventListener(HIDE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener(HIDE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
