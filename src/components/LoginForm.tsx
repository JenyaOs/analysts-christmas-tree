"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginWithCodeAction } from "@/lib/actions";
import { aliasEmoji } from "@/lib/format";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginWithCodeAction, { ok: true });
  const router = useRouter();

  useEffect(() => {
    if (state.ok && state.message) {
      router.refresh();
    }
  }, [state, router]);

  if (state.ok && state.message) {
    return (
      <div className="animate-pop rounded-2xl border border-lime-400/30 bg-lime-400/8 p-5 text-center">
        <p className="text-2xl" aria-hidden="true">
          🎄
        </p>
        <p className="mt-2 text-sm font-semibold text-cream-100">С возвращением!</p>
        <p className="mt-1 text-xs text-cream-100/60">
          Ты вошёл как {aliasEmoji(state.message)} <span className="font-semibold text-lime-300">{state.message}</span>.
          Ответы, баллы и игрушки снова на месте.
        </p>
        <button type="button" className="btn-primary mt-3 !px-4 !py-2 !text-xs" onClick={() => router.refresh()}>
          Перейти в профиль
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label className="field-label" htmlFor="accessCode">
          Код доступа
        </label>
        <p className="field-hint mb-1.5">
          Прислали при первом входе — формат <span className="text-lime-300">ELKA-XXXX-XXXX</span>. Регистр и дефисы не
          важны.
        </p>
        <input
          id="accessCode"
          name="accessCode"
          className="input font-mono uppercase tracking-[0.12em]"
          placeholder="ELKA-7F3K-9Q2M"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          required
        />
        {state.errors?.accessCode ? (
          <p className="mt-1 text-[11px] text-berry-400">{state.errors.accessCode}</p>
        ) : null}
      </div>

      {!state.ok && state.message ? <p className="text-[11px] text-berry-400">{state.message}</p> : null}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Проверяем код…" : "Войти в игровой профиль"}
      </button>

      <p className="text-[10px] leading-relaxed text-cream-100/40">
        Вход по коду восстанавливает твой профиль на любом устройстве: псевдоним, ответы и баллы. Если код потерялся,
        организатор может посмотреть его в панели управления.
      </p>
    </form>
  );
}
