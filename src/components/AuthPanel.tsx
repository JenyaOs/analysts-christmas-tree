"use client";

import { useState } from "react";
import { JoinForm } from "./JoinForm";
import { LoginForm } from "./LoginForm";

export function AuthPanel({ initialAlias }: { initialAlias?: string }) {
  const [tab, setTab] = useState<"join" | "login">("join");

  return (
    <div className="surface p-3.5 sm:p-5">
      <div className="mb-3 flex gap-1 rounded-full border border-cream-100/10 bg-pine-950/50 p-1 sm:mb-4">
        {[
          { key: "join" as const, label: "Присоединиться", icon: "✨" },
          { key: "login" as const, label: "У меня есть код", icon: "🔑" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            aria-pressed={tab === item.key}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
              tab === item.key
                ? "bg-lime-400/15 text-lime-300 shadow-[inset_0_0_0_1px_rgba(182,255,95,0.35)]"
                : "text-cream-100/60 hover:text-cream-100"
            }`}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      {tab === "join" ? <JoinForm initialAlias={initialAlias} /> : <LoginForm />}
    </div>
  );
}
