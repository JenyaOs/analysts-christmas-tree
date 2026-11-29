"use client";

import { useState } from "react";

export function AccessCode({
  code,
  label = "Код доступа",
  compact = false,
}: {
  code: string | null;
  label?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(!compact);

  if (!code) {
    return (
      <p className="text-[11px] text-cream-100/45">
        Код ещё не создан — он появится при следующем входе или по кнопке «Создать новый код».
      </p>
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code ?? "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code
        className={`rounded-xl border border-lime-400/30 bg-pine-950/60 px-2.5 py-1.5 font-mono tracking-[0.14em] text-lime-300 ${
          compact ? "text-[12px]" : "text-sm"
        }`}
      >
        {revealed ? code : "••••-••••-••••"}
      </code>
      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="rounded-full border border-cream-100/20 px-2.5 py-1 text-[10px] text-cream-100/70 hover:border-lime-400/50 hover:text-lime-300"
        >
          Показать
        </button>
      ) : null}
      <button
        type="button"
        onClick={copy}
        className="rounded-full border border-cream-100/20 px-2.5 py-1 text-[10px] text-cream-100/70 hover:border-lime-400/50 hover:text-lime-300"
        aria-label={`Скопировать ${label.toLowerCase()}`}
      >
        {copied ? "Скопировано ✓" : "Скопировать"}
      </button>
    </div>
  );
}
