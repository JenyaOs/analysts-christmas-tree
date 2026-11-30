import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTaskPhase, isTaskTextVisible } from "@/lib/answers";
import { formatDate } from "@/lib/format";
import { getAllTasks, getCurrentParticipant, getTaskByNumber } from "@/lib/game";
import { ParticipantGate } from "@/components/ParticipantGate";

export const dynamic = "force-dynamic";

/**
 * Страница закрытого задания по номеру: ни названия, ни описания, ни инструмента.
 * Как только задание открывается, пользователь попадает на обычную страницу по слагу.
 */
export default async function LockedTaskPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const taskNumber = Number(number);
  if (!Number.isFinite(taskNumber)) notFound();

  const [task, participant, allTasks] = await Promise.all([
    getTaskByNumber(taskNumber),
    getCurrentParticipant(),
    getAllTasks(),
  ]);
  if (!task) notFound();

  if (!participant) {
    return (
      <ParticipantGate
        icon="🎁"
        title="Задания и ответы — для участников"
        description="Задание, его форма и анонимные ответы коллег доступны после входа в игровой профиль. Сама ёлка видна всем без входа."
      />
    );
  }

  const phase = getTaskPhase(task);
  if (isTaskTextVisible(task)) redirect(`/tasks/${task.slug}`);

  const index = allTasks.findIndex((item) => item.number === taskNumber);
  const previous = allTasks[index - 1];
  const next = allTasks[index + 1];

  return (
    <div className="mx-auto max-w-xl">
      <div className="surface-glass relative overflow-hidden p-6 text-center sm:p-8">
        <div className="tree-aurora pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full" aria-hidden="true" />
        <div className="relative">
          <p className="text-5xl" aria-hidden="true">
            🔒
          </p>
          <p className="eyebrow mt-4">Задание № {task.number}</p>
          <h1 className="display-title mt-2 text-[clamp(1.6rem,4vw,2.4rem)]">{task.title}</h1>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-300/30 bg-gold-300/10 px-3 py-1 text-[11px] font-semibold text-gold-300">
            🔒 {phase === "upcoming" ? "Задание недоступно до открытия" : "Задание готовится"}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-cream-100/65">
            {phase === "upcoming"
              ? `Описание, пример, инструмент и форма откроются ${formatDate(task.publishAt)}.`
              : "Задание готовится организаторами и станет доступно позже."}
          </p>

          {phase === "upcoming" ? (
            <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-2 text-left">
              <div className="rounded-xl border border-cream-100/10 bg-cream-100/4 p-2.5">
                <p className="text-[9px] uppercase tracking-[0.1em] text-cream-100/40">открытие</p>
                <p className="mt-0.5 text-[11px] font-semibold text-lime-300">{formatDate(task.publishAt)}</p>
              </div>
              <div className="rounded-xl border border-cream-100/10 bg-cream-100/4 p-2.5">
                <p className="text-[9px] uppercase tracking-[0.1em] text-cream-100/40">баллы</p>
                <p className="mt-0.5 text-[11px] font-semibold text-cream-100">+{task.points}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/tasks" className="btn-primary">
              Все задания
            </Link>
            <Link href="/" className="btn-ghost">
              К ёлке
            </Link>
          </div>
        </div>
      </div>

      {previous || next ? (
        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-cream-100/45">
          {previous ? (
            <Link href={isTaskTextVisible(previous) ? `/tasks/${previous.slug}` : `/tasks/n/${previous.number}`} className="hover:text-lime-300">
              ← №{previous.number}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={isTaskTextVisible(next) ? `/tasks/${next.slug}` : `/tasks/n/${next.number}`} className="hover:text-lime-300">
              №{next.number} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      ) : null}
    </div>
  );
}
