import Link from "next/link";
import { aliasEmoji, formatNumber, plural } from "@/lib/format";
import {
  getCombinedLeaderboard,
  getCurrentParticipant,
  getGameStats,
} from "@/lib/game";
import { ParticipantGate } from "@/components/ParticipantGate";

export const dynamic = "force-dynamic";

function CombinedLeaderboard({
  rows,
  participantId,
}: {
  rows: Array<{ participantId: number; alias: string; points: number; likes: number; total: number; submissionCount: number }>;
  participantId?: number;
}) {
  const max = rows[0]?.total ?? 1;
  return (
    <ol className="mt-3 space-y-1.5">
      {rows.map((row, index) => {
        const mine = row.participantId === participantId;
        return (
          <li
            key={row.participantId}
            className={`relative overflow-hidden rounded-xl border px-3 py-2 ${
              mine ? "border-lime-400/50 bg-lime-400/10" : "border-cream-100/10 bg-cream-100/4"
            }`}
          >
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-lime-400/16 via-moss-400/10 to-transparent"
              style={{ width: `${Math.max(6, (row.total / max) * 100)}%` }}
              aria-hidden="true"
            />
            <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  index === 0
                    ? "bg-gold-300 text-pine-950"
                    : index === 1
                      ? "bg-cream-200/80 text-pine-950"
                      : index === 2
                        ? "bg-gold-400/40 text-pine-950"
                        : "bg-cream-100/10 text-cream-100/60"
                }`}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-xs text-cream-100/85">
                {aliasEmoji(row.alias)} {row.alias}
                {mine ? <span className="chip chip-gold ml-2">ты</span> : null}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-cream-100/45">
                <span className="rounded-full bg-cream-100/8 px-1.5 py-0.5">🎯 {row.points} заданий</span>
                <span className="rounded-full bg-berry-400/12 px-1.5 py-0.5 text-berry-400">♥ {row.likes}</span>
              </span>
              <span className="w-16 text-right text-xs font-bold text-lime-300">
                {formatNumber(row.total)}
                <span className="ml-1 text-[9px] font-medium text-cream-100/40">б.</span>
              </span>
            </div>
          </li>
        );
      })}
      {rows.length === 0 ? (
        <li className="rounded-xl border border-dashed border-cream-100/15 p-4 text-center text-xs text-cream-100/45">
          Рейтинг пока пуст. Первые ответы — и здесь появятся игрушки и позиции.
        </li>
      ) : null}
    </ol>
  );
}

export default async function RatingsPage() {
  const participant = await getCurrentParticipant();

  if (!participant) {
    return (
      <ParticipantGate
        icon="🏆"
        title="Рейтинги открыты участникам"
        description="Общий рейтинг участников (баллы за задания + лайки) виден внутри игры. Войди в профиль, чтобы увидеть свою позицию и достижения."
      />
    );
  }

  const [leaderboard, stats] = await Promise.all([getCombinedLeaderboard(20), getGameStats()]);
  const myRow = leaderboard.find((row) => row.participantId === participant.id);
  const myRank = myRow ? leaderboard.findIndex((row) => row.participantId === participant.id) + 1 : null;

  return (
    <div className="space-y-7">
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/me" className="text-[11px] text-cream-100/45 hover:text-lime-300">
            ← Профиль участника
          </Link>
          <span className="chip">Общий рейтинг</span>
        </div>
        <h1 className="display-title mt-3 text-[clamp(1.9rem,4.6vw,3rem)]">Кто делает ёлку ярче</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream-100/65">
          Единый рейтинг игры складывается из баллов за принятые задания и лайков, полученных на опубликованные ответы. В
          конце игры подводим итоги, публикуем лучшие ответы, объявляем победителей и вручаем призы.
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="chip chip-muted">
            {stats.participants} {plural(stats.participants, "участник", "участника", "участников")}
          </span>
          <span className="chip chip-muted">{stats.ornaments} игрушек</span>
          <span className="chip chip-muted">{stats.likes} симпатий</span>
          <span className="chip chip-gold">Финал: 28–31 декабря</span>
        </div>
      </header>

      <section className="grid gap-2.5 sm:gap-3 lg:grid-cols-[1.6fr_1fr]">
        <div className="surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="section-title">Общий рейтинг</h2>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className="chip chip-muted">🎯 баллы за задания</span>
              <span className="chip chip-muted">♥ полученные лайки</span>
              <span className="chip">итог = задания + лайки</span>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-cream-100/45">
            Каждое принятое задание приносит 10 баллов (ретроспектива №12 — 15), каждый лайк на опубликованном ответе — 1
            балл. Оба показателя суммируются в один зачёт.
          </p>
          <CombinedLeaderboard rows={leaderboard} participantId={participant.id} />
        </div>

        <div className="space-y-3">
          <div className="surface p-4 sm:p-5">
            <h2 className="eyebrow">Моя позиция</h2>
            {myRow ? (
              <>
                <p className="mt-2 font-display text-4xl font-bold leading-none text-lime-300">
                  {myRank}
                  <span className="ml-1 text-sm font-medium text-cream-100/40">место</span>
                </p>
                <dl className="mt-3 space-y-1.5 text-xs text-cream-100/60">
                  <div className="flex items-center justify-between">
                    <dt>Баллы за задания</dt>
                    <dd className="font-semibold text-cream-100">{myRow.points}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt>Лайки на ответах</dt>
                    <dd className="font-semibold text-berry-400">{myRow.likes}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-cream-100/10 pt-1.5">
                    <dt className="font-semibold text-cream-100">Итог</dt>
                    <dd className="font-bold text-lime-300">{myRow.total} б.</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt>Принятых ответов</dt>
                    <dd>{myRow.submissionCount}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-cream-100/50">
                У тебя пока нет принятых ответов. Выполни первое открытое задание — и появишься в общем рейтинге.
              </p>
            )}
            <Link href="/me" className="btn-primary mt-3 !px-3 !py-1.5 !text-[11px]">
              К моим заданиям
            </Link>
          </div>

          <div className="surface p-4 sm:p-5">
            <h2 className="eyebrow">Как считается</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-cream-100/60">
              <li>· 10 баллов за каждое принятое задание;</li>
              <li>· 15 баллов за итоговую ретроспективу №12;</li>
              <li>· +1 балл за каждый лайк на опубликованном ответе;</li>
              <li>· один участник — один ответ на задание;</li>
              <li>· отклонённые и удалённые ответы не учитываются.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Формула рейтинга",
            items: [
              "задания: 10 баллов за ответ (№12 — 15)",
              "лайки: 1 балл за каждую симпатию",
              "итог = задания + лайки",
              "при равенстве выше тот, у кого больше ответов",
            ],
          },
          {
            title: "Что учитывает модерация",
            items: [
              "Соответствие заданию и инструменту",
              "Отсутствие персональных данных",
              "Уважительный тон",
              "Скрытые и удалённые ответы не участвуют в рейтингах",
            ],
          },
          {
            title: "Итоги и призы",
            items: [
              "Лучшие идеи и ответы участников",
              "Награждение и специальные номинации",
              "Публикация итоговой статистики",
              "Финальная сияющая ёлка",
            ],
          },
        ].map((block) => (
          <div key={block.title} className="surface p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-gold-300">{block.title}</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-cream-100/65">
              {block.items.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="surface-light flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pine-700/70">Финал: 28–31 декабря</p>
          <p className="mt-1 max-w-lg text-sm font-medium leading-relaxed text-pine-900">
            Праздничное подведение итогов: лучшие идеи и ответы, награждение и специальные номинации, итоговая статистика и
            финальная сияющая ёлка.
          </p>
        </div>
        <Link href="/tree" className="btn-primary">
          Посмотреть ёлку
        </Link>
      </section>
    </div>
  );
}
