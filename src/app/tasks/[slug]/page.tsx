import Link from "next/link";
import { notFound } from "next/navigation";
import { displayTaskTitle, getTaskPhase, isTaskTextVisible, PHASE_LABELS } from "@/lib/answers";
import { formatDate, formatDeadline, formatNumber, plural } from "@/lib/format";
import {
  getAllTasks,
  getApprovedFeed,
  getCurrentParticipant,
  getMySubmission,
  getTaskBySlug,
} from "@/lib/game";
import { AnswerCard } from "@/components/AnswerCard";
import { TaskForm } from "@/components/TaskForm";
import { ParticipantGate } from "@/components/ParticipantGate";
import { TaskSwipeArea } from "@/components/TaskSwipeArea";

export const dynamic = "force-dynamic";

export default async function TaskPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const task = await getTaskBySlug(slug);
  if (!task) notFound();

  const participant = await getCurrentParticipant();

  if (!participant) {
    return (
      <ParticipantGate
        icon="🎁"
        title="Задания и ответы — для участников"
        description="Задание, его форма и анонимные ответы коллег доступны после входа в игровой профиль. Сама ёлка видна всем без входа."
      />
    );
  }

  const [feed, allTasks, mySubmission] = await Promise.all([
    getApprovedFeed({ taskId: task.id, participantId: participant?.id ?? null, limit: 24 }),
    getAllTasks(),
    getMySubmission(task.id, participant.id),
  ]);

  const phase = getTaskPhase(task);
  const isOpen = phase === "open";
  const index = allTasks.findIndex((item) => item.id === task.id);
  const previous = allTasks[index - 1];
  const next = allTasks[index + 1];
  const neighbourTitle = (item: typeof previous) =>
    item ? displayTaskTitle(item) : undefined;
  const neighbourHref = (item: typeof previous) =>
    !item ? undefined : isTaskTextVisible(item) ? `/tasks/${item.slug}` : `/tasks/n/${item.number}`;

  // До даты открытия задание полностью недоступно: не показываем ни описание,
  // ни пример, ни форму, ни ответы участников.
  if (phase === "upcoming" || phase === "draft") {
    const upcoming = phase === "upcoming";
    return (
      <div className="mx-auto max-w-xl">
        <div className="surface-glass relative overflow-hidden p-6 text-center sm:p-8">
          <div
            className="tree-aurora pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-5xl" aria-hidden="true">
              🔒
            </p>
            <p className="eyebrow mt-4">Задание № {task.number}</p>
            <h1 className="display-title mt-2 text-[clamp(1.6rem,4vw,2.4rem)]">{task.title}</h1>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-300/30 bg-gold-300/10 px-3 py-1 text-[11px] font-semibold text-gold-300">
              🔒 {upcoming ? "Задание недоступно до открытия" : "Задание готовится"}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-cream-100/65">
              {upcoming
                ? `Описание, пример, инструмент и форма откроются ${formatDate(task.publishAt)}.`
                : "Задание готовится организаторами и станет доступно позже."}
            </p>

            {upcoming ? (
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
              <Link href={`/tasks/${previous.slug}`} className="hover:text-lime-300">
                ← №{previous.number}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/tasks/${next.slug}`} className="hover:text-lime-300">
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
  const totalLikes = feed.reduce((sum, answer) => sum + answer.likes, 0);

  return (
    <TaskSwipeArea
      previous={previous ? { number: previous.number, slug: neighbourHref(previous)!.replace("/tasks/", ""), title: neighbourTitle(previous)! } : null}
      next={next ? { number: next.number, slug: next.slug, title: displayTaskTitle(next) } : null}
    >
    <div className="space-y-7 pb-16 sm:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link href="/tasks" className="text-cream-100/55 hover:text-lime-300">
          ← Каталог заданий
        </Link>
        <div className="flex gap-2">
          {previous ? (
            <Link href={`/tasks/${previous.slug}`} className="btn-ghost !py-1.5 !text-[11px]">
              ← №{previous.number}
            </Link>
          ) : null}
          {next ? (
            <Link href={`/tasks/${next.slug}`} className="btn-ghost !py-1.5 !text-[11px]">
              №{next.number} →
            </Link>
          ) : null}
        </div>
      </div>

      <header className="surface relative overflow-hidden p-4 sm:p-6">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime-400/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip ${phase === "open" ? "" : phase === "closed" ? "chip-gold" : "chip-muted"}`}>
              {PHASE_LABELS[phase]}
            </span>
            <span className="chip chip-gold">{task.tool}</span>
            <span className="chip chip-muted">Неделя {task.week}</span>
            <span className="chip chip-muted">{task.points} баллов</span>
          </div>

          <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] md:gap-6">
            {/* Название и описание */}
            <div className="min-w-0">
              <p className="eyebrow">Задание № {task.number}</p>
              <h1 className="mt-1.5 text-[clamp(1.55rem,3.4vw,2.4rem)] font-bold leading-[1.1] tracking-[-0.02em] text-cream-100">
                {task.title}
              </h1>
              <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-cream-100/70 sm:text-sm">
                {task.description.split("\n\n").map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Пример справа */}
            <aside className="min-w-0 md:border-l md:border-cream-100/10 md:pl-5">
              {task.example ? (
                <div className="rounded-2xl border border-gold-300/25 bg-gold-300/8 p-3.5 sm:p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300">Пример</p>
                  <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-cream-100/75 sm:text-xs">
                    {task.example}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-cream-100/15 p-3.5 text-[11px] leading-relaxed text-cream-100/40 sm:p-4">
                  Здесь появится пример ответа, когда организаторы его добавят.
                </div>
              )}
            </aside>
          </div>

          {/* Мелкая статистика внизу */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-cream-100/10 pt-2.5 text-[10px] text-cream-100/40 sm:text-[11px]">
            <span>
              {formatNumber(feed.length)}{" "}
              {plural(feed.length, "опубликованный ответ", "опубликованных ответа", "опубликованных ответов")} ·{" "}
              {formatNumber(totalLikes)} {plural(totalLikes, "лайк", "лайка", "лайков")}
            </span>
            <span className="text-cream-100/15">|</span>
            <span>{task.dateLabel}</span>
            <span className="text-cream-100/15">|</span>
            <span>приём до {formatDeadline(task.closesAt)}</span>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4 sm:space-y-5">
          <TaskForm
            task={task}
            initialAnswers={mySubmission?.answers ?? null}
            existingStatus={mySubmission?.status ?? null}
            participantAlias={participant.alias}
            isOpen={isOpen}
            phase={phase}
            isOrganizer={participant.isOrganizer}
          />

          {mySubmission?.moderationNote ? (
            <p className="rounded-xl border border-gold-300/30 bg-gold-300/10 px-3 py-2 text-xs text-gold-300">
              Комментарий модератора: {mySubmission.moderationNote}
            </p>
          ) : null}

          <section>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-lime-300">
                Ответы участников ({feed.length})
              </h2>
              <Link href="/feed" className="text-xs text-cream-100/50 hover:text-lime-300">
                Все задания →
              </Link>
            </div>
            {feed.length === 0 ? (
              <div className="surface p-6 text-center text-sm text-cream-100/60">
                По этому заданию пока нет опубликованных ответов. Стань первым — игрушка уже ждёт своё место на ёлке!
              </div>
            ) : (
              <div className="space-y-3">
                {feed.map((answer) => (
                  <AnswerCard key={answer.id} answer={answer} showTask={false} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          {task.number === 12 ? (
            <div className="surface-light p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pine-700/70">Финальное послание участнику</p>
              <p className="mt-1.5 text-xs leading-relaxed text-pine-900">
                «Спасибо, что был частью нашей системы в 2026 году. В 2027-м давай не просто загадывать желания, а
                воплощать их вместе. Ведь Комьюнити аналитиков S7 — это мы!»
              </p>
            </div>
          ) : null}

          <div className="surface p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">Как это работает</h2>
            <ol className="mt-2 grid gap-1.5 text-[11px] text-cream-100/60">
              <li>1. Заполни форму — можно по шагам.</li>
              <li>2. Проверь ответ и отправь.</li>
              <li>3. {task.moderationEnabled ? "После модерации" : "Сразу"} — игрушка на ёлке.</li>
              <li>4. Собирай лайки: чем больше лайков, тем ярче шар.</li>
            </ol>
            <p className="mt-2 text-[10px] text-cream-100/35">🔒 Ответы публикуются под псевдонимом.</p>
          </div>

          {task.number === 12 ? (
            <div className="surface-light p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pine-700/70">Финальное послание участнику</p>
              <p className="mt-1.5 text-xs leading-relaxed text-pine-900">
                «Спасибо, что был частью нашей системы в 2026 году. В 2027-м давай не просто загадывать желания, а
                воплощать их вместе. Ведь Комьюнити аналитиков S7 — это мы!»
              </p>
            </div>
          ) : null}

          <div className="surface p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">Как это работает</h2>
            <ol className="mt-2.5 space-y-2 text-xs text-cream-100/65">
              <li>1. Заполни форму и проверь введённые данные перед отправкой.</li>
              <li>2. После отправки появится праздничное подтверждение.</li>
              <li>3. {task.moderationEnabled ? "Ответ проходит модерацию и публикуется под псевдонимом." : "Ответ сразу публикуется под псевдонимом."}</li>
              <li>4. Каждый принятый ответ добавляет игрушку на общую ёлку.</li>
              <li>5. Читай ответы коллег и ставь лайки — от них игрушки становятся больше.</li>
            </ol>
          </div>

          <div className="surface p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">Твоя статистика</h2>
            {participant ? (
              <div className="mt-2 space-y-1.5 text-xs text-cream-100/65">
                <p>
                  Псевдоним: <span className="text-cream-100">{participant.alias}</span>
                </p>
                <p>
                  Статус ответа:{" "}
                  <span className="text-cream-100">
                    {mySubmission
                      ? mySubmission.status === "approved"
                        ? "опубликован"
                        : mySubmission.status === "pending"
                          ? "на модерации"
                          : "отклонён модератором"
                      : "ещё не отправлен"}
                  </span>
                </p>
                <Link href="/me" className="mt-1 inline-block text-lime-300 link-underline">
                  Мой профиль и достижения →
                </Link>
              </div>
            ) : (
              <div className="mt-2 text-xs text-cream-100/65">
                <p>Чтобы отправить ответ и получать лайки, нужно войти в игру.</p>
                <Link href="/me" className="btn-primary mt-2 !px-3 !py-1.5 !text-[11px]">
                  Присоединиться
                </Link>
              </div>
            )}
          </div>

          <div className="surface p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-lime-300">Другие задания</h2>
            <ul className="mt-2 space-y-1.5 text-xs">
              {allTasks
                .filter((item) => item.id !== task.id)
                .slice(0, 5)
                .map((item) => (
                  <li key={item.id}>
                    <Link href={neighbourHref(item)!} className="text-cream-100/65 hover:text-lime-300">
                      {displayTaskTitle(item)}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
    </TaskSwipeArea>

  );
}
