"use client";

import { useMemo, type ReactNode } from "react";
import { clearViewedAnswers, useHideViewedPreference, useViewedAnswers } from "@/lib/viewed";
import { ViewTracker } from "./ViewTracker";

export type FeedItem = { id: number; node: ReactNode };

export function FeedList({ items, emptyHint }: { items: FeedItem[]; emptyHint?: string }) {
  const { viewed } = useViewedAnswers();
  const [hideViewed, setHideViewed] = useHideViewedPreference();

  const visible = useMemo(
    () => (hideViewed ? items.filter((item) => !viewed.has(item.id)) : items),
    [items, hideViewed, viewed],
  );
  const viewedCount = items.filter((item) => viewed.has(item.id)).length;
  const hiddenCount = items.length - visible.length;

  return (
    <div>
      <div className="surface mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 p-2.5 sm:p-3">
        <button
          type="button"
          onClick={() => setHideViewed(!hideViewed)}
          aria-pressed={hideViewed}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
            hideViewed
              ? "border-lime-400/70 bg-lime-400/15 text-lime-300"
              : "border-cream-100/20 text-cream-100/65 hover:border-lime-400/50 hover:text-lime-300"
          }`}
        >
          <span aria-hidden="true">{hideViewed ? "👁️‍🗨️" : "👁️"}</span>
          {hideViewed ? "Просмотренные скрыты" : "Скрыть просмотренные"}
        </button>

        <span className="text-[10px] text-cream-100/45">
          просмотрено {viewedCount} из {items.length}
          {hideViewed && hiddenCount > 0 ? ` · скрыто ${hiddenCount}` : ""}
        </span>

        {viewedCount > 0 ? (
          <button
            type="button"
            onClick={() => clearViewedAnswers()}
            className="ml-auto text-[10px] text-cream-100/45 underline-offset-2 hover:text-lime-300 hover:underline"
          >
            Сбросить просмотры
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <div className="surface p-8 text-center">
          <p className="text-3xl" aria-hidden="true">
            🎉
          </p>
          <p className="mt-2 text-sm text-cream-100/70">Все ответы этой подборки просмотрены!</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-cream-100/45">
            {emptyHint ?? "Отключи фильтр, чтобы вернуться к прочитанным ответам, или загляни в другие задания."}
          </p>
          <button type="button" onClick={() => setHideViewed(false)} className="btn-primary mt-4">
            Показать все ответы
          </button>
        </div>
      ) : (
        <div className="grid gap-2.5 sm:gap-3 md:grid-cols-2">
          {visible.map((item) => (
            <ViewTracker key={item.id} id={item.id}>
              {item.node}
            </ViewTracker>
          ))}
        </div>
      )}
    </div>
  );
}
