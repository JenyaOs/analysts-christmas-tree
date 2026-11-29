"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { suggestAliasesAction, updateAliasAction } from "@/lib/actions";
import { ALIAS_MAX, generateAliasCandidate, validateAliasFormat } from "@/lib/alias";
import { aliasEmoji } from "@/lib/format";

export function AliasEditor({ currentAlias }: { currentAlias: string }) {
  const [state, formAction, pending] = useActionState(updateAliasAction, { ok: true });
  const [alias, setAlias] = useState(currentAlias);
  const [isShuffling, startShuffle] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (state.ok && state.message) router.refresh();
  }, [state, router]);

  const localError = validateAliasFormat(alias);
  const changed = alias.trim() !== currentAlias;

  function shuffle() {
    setAlias(generateAliasCandidate());
    startShuffle(async () => {
      const suggestions = await suggestAliasesAction(1);
      if (suggestions[0]) setAlias(suggestions[0]);
    });
  }

  return (
    <div className="surface p-4">
      <h2 className="eyebrow">Игровой псевдоним</h2>
      <p className="mt-1 text-[10px] leading-relaxed text-cream-100/40">
        Виден всем участникам в ответах и рейтингах. Его можно поправить — новый псевдоним применится ко всем уже
        опубликованным ответам. Имя и контакты остаются приватными.
      </p>
      <form action={formAction} className="mt-2.5 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-base" aria-hidden="true">
            {aliasEmoji(alias || currentAlias)}
          </span>
          <input
            name="alias"
            value={alias}
            onChange={(event) => setAlias(event.target.value)}
            maxLength={ALIAS_MAX}
            className="input !py-1.5 !text-[12px] font-semibold"
            aria-label="Игровой псевдоним"
            autoComplete="off"
            spellCheck={false}
            required
          />
          <button
            type="button"
            onClick={shuffle}
            disabled={isShuffling}
            className="btn-ghost shrink-0 !px-2.5 !py-1.5 !text-[11px]"
            title="Перегенерировать псевдоним"
          >
            🎲
          </button>
        </div>
        {localError ? <p className="text-[10px] text-berry-400">{localError}</p> : null}
        {state.errors?.alias ? <p className="text-[10px] text-berry-400">{state.errors.alias}</p> : null}
        {state.suggestions && state.suggestions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1">
            {state.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setAlias(suggestion)}
                className="rounded-full border border-cream-100/20 px-2 py-0.5 text-[10px] text-cream-100/70 hover:border-lime-400/60 hover:text-lime-300"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="btn-primary !px-3 !py-1.5 !text-[11px]"
            disabled={pending || Boolean(localError) || !changed}
          >
            {pending ? "Сохраняем…" : "Сохранить псевдоним"}
          </button>
          {state.message ? (
            <span className={`text-[10px] ${state.ok ? "text-lime-300" : "text-berry-400"}`}>{state.message}</span>
          ) : null}
        </div>
      </form>
    </div>
  );
}
