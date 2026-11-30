import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getTaskPhase, type GameTask } from "@/lib/answers";

type CardStatus = "new" | "pending" | "approved" | "rejected";

const STATUS_META: Record<CardStatus, { label: string; className: string; icon: string }> = {
  new: { label: "Новое задание", className: "chip", icon: "✨" },
  pending: { label: "На модерации", className: "chip chip-gold", icon: "⏳" },
  approved: { label: "Опубликовано", className: "chip !border-moss-400/50 !bg-moss-400/15 !text-moss-400", icon: "✓" },
  rejected: { label: "На модерации", className: "chip chip-muted", icon: "⏳" },
};

function cardStatus(phase: string, submissionStatus?: string | null): CardStatus {
  if (submissionStatus === "pending" || submissionStatus === "rejected") return "pending";
  if (submissionStatus === "approved") return "approved";
  return "new";
}

export function TaskCard({
  task,
  submissionStatus,
}: {
  task: GameTask;
  submissionStatus?: string | null;
}) {
  const phase = getTaskPhase(task);
  const status = STATUS_META[cardStatus(phase, submissionStatus)];
  const locked = phase === "upcoming";
  const closed = phase === "closed";

  return (
    <Link
      href={locked ? `/tasks/n/${task.number}` : `/tasks/${task.slug}`}
      className="surface group flex h-full flex-col p-4 transition hover:border-lime-400/40 hover:shadow-[0_26px_60px_-38px_rgba(168,224,99,0.55)] sm:p-5"
    >
      {/* 1. Название */}
      <div className="flex items-start justify-between gap-2">
        <p className="font-display text-xs font-bold text-lime-300/70">№{task.number}</p>
        {/* 4. Статус */}
        <span className={status.className}>
          <span aria-hidden="true">{status.icon}</span>
          {status.label}
        </span>
      </div>
      <h3 className="mt-1.5 text-[16px] font-semibold leading-snug text-cream-100 group-hover:text-lime-300 sm:text-[17px]">
        {locked ? "Задание появится в дату открытия" : task.title}
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {/* 2. Тип / инструмент (у закрытых заданий скрыт) */}
        {task.tool && !locked ? (
          <span className="rounded-full border border-gold-300/30 bg-gold-300/10 px-2 py-0.5 text-[10px] font-semibold text-gold-300">
            {task.tool}
          </span>
        ) : null}
        {locked ? (
          <span className="rounded-full border border-cream-100/12 bg-cream-100/5 px-2 py-0.5 text-[10px] text-cream-100/45">
            содержание скрыто
          </span>
        ) : null}
        {/* 3. Дата открытия */}
        <span className="rounded-full border border-cream-100/12 bg-cream-100/5 px-2 py-0.5 text-[10px] text-cream-100/60">
          {locked ? "🔒 " : ""}открытие {formatDate(task.publishAt)}
        </span>
      </div>

      {/* 5. Баллы за выполнение */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3.5 text-[11px]">
        <span className="inline-flex items-center gap-1 rounded-full bg-lime-400/10 px-2 py-0.5 font-bold text-lime-300">
          +{task.points}
          <span className="font-medium text-lime-300/70">баллов</span>
        </span>
        <span className="text-[10px] text-cream-100/35">
          {closed ? "приём закрыт" : locked ? `откроется ${formatDate(task.publishAt)}` : "приём открыт"}
        </span>
      </div>
    </Link>
  );
}
