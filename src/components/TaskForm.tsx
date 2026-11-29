"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Answers, CardValue } from "@/db/schema";
import {
  emptyAnswers,
  isFieldVisible,
  summarizeAnswers,
  validateAnswers,
  validateField,
  type GameField,
  type GameTask,
  type TaskPhase,
} from "@/lib/answers";
import { submitAnswerAction } from "@/lib/actions";
import { aliasEmoji, formatDate, formatDeadline } from "@/lib/format";
import { SummaryList } from "./SummaryList";

type Props = {
  task: GameTask;
  initialAnswers: Answers | null;
  existingStatus: "pending" | "approved" | "rejected" | null;
  participantAlias: string | null;
  isOpen: boolean;
  phase: TaskPhase;
  isOrganizer: boolean;
};

type Screen = "edit" | "preview" | "done";
type ViewMode = "steps" | "all";

const STATUS_TEXT: Record<string, string> = {
  pending: "Ответ ждёт модерации — игрушка уже в пути!",
  approved: "Ответ опубликован на ёлке. Спасибо за вклад!",
  rejected: "Модератор не опубликовал ответ. Можно исправить и отправить снова.",
};

const VIEW_KEY = "elka_form_view";

function requiredIcon(required: boolean) {
  return required ? <span className="text-berry-400">*</span> : <span className="text-[10px] text-cream-100/35">необязательно</span>;
}

function isAnswered(field: GameField, value: Answers[string]): boolean {
  return !validateField(field, value ?? null);
}

export function TaskForm({ task, initialAnswers, existingStatus, participantAlias, isOpen, phase, isOrganizer }: Props) {
  const [answers, setAnswers] = useState<Answers>(() => initialAnswers ?? emptyAnswers(task.fields));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [screen, setScreen] = useState<Screen>("edit");
  const [mode, setMode] = useState<ViewMode>(() => {
    if (typeof window === "undefined") return "steps";
    return window.localStorage.getItem(VIEW_KEY) === "all" ? "all" : "steps";
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [showLockedPreview, setShowLockedPreview] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const visibleFields = useMemo(
    () => task.fields.filter((field) => isFieldVisible(field, answers)),
    [task.fields, answers],
  );

  const requiredFields = visibleFields.filter((field) => field.required);
  const doneRequired = requiredFields.filter((field) => isAnswered(field, answers[field.key])).length;
  const progress = requiredFields.length === 0 ? 100 : Math.round((doneRequired / requiredFields.length) * 100);
  const safeIndex = Math.min(stepIndex, Math.max(0, visibleFields.length - 1));
  const currentField = visibleFields[safeIndex];
  const isLastStep = safeIndex >= visibleFields.length - 1;
  const minutes = Math.max(1, Math.round(visibleFields.length * 0.6));

  function changeMode(next: ViewMode) {
    setMode(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // приватный режим — просто переключаемся без сохранения
    }
  }

  function setAnswer(key: string, value: Answers[string]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function toggleList(key: string, option: string) {
    const current = Array.isArray(answers[key]) ? (answers[key] as string[]) : [];
    const next = current.includes(option) ? current.filter((entry) => entry !== option) : [...current, option];
    setAnswer(key, next);
  }

  function setCardValue(key: string, index: number, cardKey: string, value: string) {
    const cards = Array.isArray(answers[key]) ? ([...answers[key]] as CardValue[]) : [];
    cards[index] = { ...(cards[index] ?? {}), [cardKey]: value };
    setAnswer(key, cards);
  }

  function goToStep(index: number) {
    setStepIndex(Math.max(0, Math.min(visibleFields.length - 1, index)));
    setServerMessage(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: Math.min(320, window.scrollY), behavior: "smooth" });
    }
  }

  function handleNext() {
    if (!currentField) {
      handlePreview();
      return;
    }
    const error = validateField(currentField, answers[currentField.key] ?? null);
    if (error) {
      setErrors((prev) => ({ ...prev, [currentField.key]: error }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next[currentField.key];
      return next;
    });
    if (isLastStep) handlePreview();
    else goToStep(safeIndex + 1);
  }

  function handlePreview() {
    const validation = validateAnswers(task.fields, answers);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      const firstKey = Object.keys(validation)[0];
      const firstIndex = visibleFields.findIndex((field) => field.key === firstKey);
      if (firstIndex >= 0) setStepIndex(firstIndex);
      setServerMessage("Осталось заполнить обязательные поля — они отмечены красным.");
      return;
    }
    setServerMessage(null);
    setScreen("preview");
    window.scrollTo({ top: 160, behavior: "smooth" });
  }

  function handleSubmit() {
    const formData = new FormData();
    formData.set("taskId", String(task.id));
    formData.set("answers", JSON.stringify(answers));
    startTransition(async () => {
      const result = await submitAnswerAction({ ok: false }, formData);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        setServerMessage(result.message ?? "Не удалось отправить ответ");
        setScreen("edit");
        return;
      }
      setServerMessage(result.message ?? null);
      setScreen("done");
      router.refresh();
      window.scrollTo({ top: 120, behavior: "smooth" });
    });
  }

  function renderField(field: GameField, disabled = false) {
    return (
      <FieldControl
        field={field}
        value={answers[field.key]}
        error={disabled ? undefined : errors[field.key]}
        onChange={(value) => setAnswer(field.key, value)}
        onToggle={(option) => toggleList(field.key, option)}
        onCardChange={(cardIndex, cardKey, value) => setCardValue(field.key, cardIndex, cardKey, value)}
        onCardKind={(cardIndex, kind) => setCardValue(field.key, cardIndex, "kind", kind)}
        onAddCard={() => {
          const cards = Array.isArray(answers[field.key]) ? (answers[field.key] as CardValue[]) : [];
          if (cards.length < field.maxCards) setAnswer(field.key, [...cards, {}]);
        }}
        onRemoveCard={(cardIndex) => {
          const cards = Array.isArray(answers[field.key]) ? (answers[field.key] as CardValue[]) : [];
          if (cards.length > field.minCards) setAnswer(field.key, cards.filter((_, i) => i !== cardIndex));
        }}
      />
    );
  }

  function fieldList(disabled: boolean) {
    return visibleFields.map((field, index) => {
      const previous = visibleFields[index - 1];
      const showGroup = field.groupLabel && field.groupLabel !== previous?.groupLabel;
      return (
        <div key={field.key} id={`field-${field.key}`}>
          {showGroup ? (
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300" aria-hidden="true" />
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-300">{field.groupLabel}</h4>
              <span className="h-px flex-1 bg-cream-100/10" />
            </div>
          ) : null}
          <fieldset disabled={disabled} className={disabled ? "pointer-events-none select-none opacity-70" : undefined}>
            {renderField(field, disabled)}
          </fieldset>
        </div>
      );
    });
  }


  if (!isOpen) {
    const upcoming = phase === "upcoming";
    return (
      <div className="surface relative overflow-hidden p-4 sm:p-6">
        <div className="absolute inset-x-0 top-0 h-28 bg-[radial-gradient(circle_at_50%_0%,rgba(240,193,90,0.18),transparent_70%)]" aria-hidden="true" />
        <div className="relative text-center">
          <p className="text-4xl" aria-hidden="true">
            {upcoming ? "🔒" : "🔔"}
          </p>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-300">
            {upcoming ? "Задание закрыто до даты открытия" : "Приём ответов завершён"}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-cream-100">
            {upcoming ? "Форма откроется в дату публикации" : "Ответы больше не принимаются"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-cream-100/60">
            {upcoming
              ? "Задания открываются по расписанию: по понедельникам, средам и пятницам."
              : "Игрушки с этого задания уже на ёлке — загляни в ответы и поставь лайки понравившимся."}
          </p>

          {upcoming ? (
            <p className="mt-3 text-[11px] text-cream-100/45">
              Откроется {formatDate(task.publishAt)} · приём ответов до {formatDeadline(task.closesAt)}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/feed" className="btn-primary">
              Смотреть ответы
            </Link>
            <Link href="/tasks" className="btn-ghost">
              К каталогу заданий
            </Link>
            {upcoming ? (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowLockedPreview((value) => !value)}
                aria-expanded={showLockedPreview}
              >
                {showLockedPreview ? "Скрыть пример формы" : "Как выглядит форма"}
              </button>
            ) : null}
          </div>
        </div>

        {upcoming && showLockedPreview ? (
          <div className="mt-5 rounded-2xl border border-dashed border-cream-100/20 bg-pine-950/40 p-4">
            <p className="mb-3 rounded-lg border border-gold-300/25 bg-gold-300/10 px-2.5 py-1.5 text-[10px] leading-relaxed text-gold-300">
              Предпросмотр без отправки. Ответить можно с {formatDate(task.publishAt)}.
            </p>
            <div className="space-y-5">{fieldList(true)}</div>
          </div>
        ) : null}
      </div>
    );
  }

  if (!participantAlias) {
    return (
      <div className="surface p-5 text-center sm:p-6">
        <p className="text-3xl" aria-hidden="true">
          🎁
        </p>
        <h3 className="mt-2 text-lg font-semibold text-cream-100">Чтобы отправить ответ, нужен игровой профиль</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-cream-100/65">
          Настоящие имя и почта останутся в приватном профиле организаторов. В игре ты выступаешь под псевдонимом.
        </p>
        <Link href="/me" className="btn-primary mt-4">
          Присоединиться к игре
        </Link>
      </div>
    );
  }

  if (screen === "done") {
    return (
      <div className="surface animate-pop relative overflow-hidden p-5 text-center sm:p-7">
        <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_50%_0%,rgba(168,224,99,0.35),transparent_70%)]" />
        <div className="relative">
          <p className="text-5xl" aria-hidden="true">
            🎄✨
          </p>
          <h3 className="mt-3 text-xl font-bold text-cream-100">Отлично! Ещё одна игрушка отправляется на нашу общую ёлку!</h3>
          <p className="mt-2 text-sm text-cream-100/70">
            Спасибо,{" "}
            <span className="font-semibold text-lime-300">
              {aliasEmoji(participantAlias)} {participantAlias}
            </span>
            ! Твой ответ сохранён.
          </p>
          <p className="mx-auto mt-3 max-w-md rounded-xl border border-gold-300/25 bg-gold-300/10 px-3 py-2 text-xs text-gold-300">
            {task.moderationEnabled
              ? "Ответ появится на ёлке после проверки модератором."
              : "Ответ сразу опубликован на ёлке под псевдонимом."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/" className="btn-primary">
              Посмотреть ёлку
            </Link>
            <Link href="/tasks" className="btn-ghost">
              К другим заданиям
            </Link>
            <button type="button" className="btn-ghost" onClick={() => setScreen("edit")}>
              Изменить ответ
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "preview") {
    return (
      <div className="surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="chip">Проверка перед отправкой</p>
            <h3 className="mt-2 text-lg font-semibold text-cream-100">Так ответ увидят другие участники</h3>
          </div>
          <span className="text-xs text-cream-100/50">
            {aliasEmoji(participantAlias)} {participantAlias}
          </span>
        </div>
        <p className="mt-3 rounded-xl border border-cream-100/12 bg-cream-100/5 p-3 text-[11px] leading-relaxed text-cream-100/60">
          🔒 Публикуется под псевдонимом. Проверь, что в тексте нет имён коллег, контактов и других персональных данных.
        </p>
        <div className="mt-4 max-h-[50vh] overflow-y-auto rounded-xl border border-cream-100/10 bg-pine-950/40 p-3 sm:p-4">
          <SummaryList
            items={summarizeAnswers(
              task.fields.map((field) => ({ ...field, publish: true })),
              answers,
              false,
            )}
          />
        </div>
        {serverMessage ? <p className="mt-3 text-xs text-berry-400">{serverMessage}</p> : null}
        <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
          <button type="button" className="btn-primary w-full sm:w-auto" onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Отправляем…" : existingStatus ? "Обновить ответ" : "Отправить ответ"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setScreen("edit")} disabled={isPending}>
            Вернуться к форме
          </button>
        </div>
      </div>
    );
  }

  const groups = Array.from(
    new Map(visibleFields.map((field) => [field.groupLabel ?? "", field.groupLabel ?? ""])).values(),
  );

  return (
    <div className="surface overflow-hidden">
      {/* Компактная шапка формы */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-100/10 px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-lime-300/70">Задание №{task.number}</p>
          <p className="text-sm font-semibold text-cream-100">
            {existingStatus ? "Обнови свой ответ" : "Ответь на вопросы"}
            <span className="ml-2 text-[11px] font-normal text-cream-100/40">
              {visibleFields.length} вопр. · ~{minutes} мин
            </span>
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-cream-100/10 bg-pine-950/50 p-0.5 text-[10px]">
          {[
            { key: "steps" as ViewMode, label: "Пошагово" },
            { key: "all" as ViewMode, label: "Всё сразу" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => changeMode(option.key)}
              aria-pressed={mode === option.key}
              className={`rounded-full px-2.5 py-1 font-semibold transition ${
                mode === option.key ? "bg-lime-400/15 text-lime-300" : "text-cream-100/50 hover:text-cream-100"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {existingStatus && STATUS_TEXT[existingStatus] ? (
        <p className="border-b border-cream-100/10 bg-cream-100/3 px-4 py-2 text-[11px] text-cream-100/55">
          <span
            className={
              existingStatus === "approved" ? "text-lime-300" : existingStatus === "pending" ? "text-gold-300" : "text-berry-400"
            }
          >
            ●
          </span>{" "}
          {STATUS_TEXT[existingStatus]}
        </p>
      ) : null}

      {mode === "steps" && currentField ? (
        <div className="px-4 py-4 sm:px-5 sm:py-5">
          {/* Прогресс */}
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-100/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime-400 to-gold-300 transition-all duration-300"
                style={{ width: `${Math.max(4, progress)}%` }}
              />
            </div>
            <span className="shrink-0 text-[10px] font-semibold text-cream-100/45">
              {safeIndex + 1} / {visibleFields.length}
            </span>
          </div>

          {/* Точки-шаги */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1">
            {visibleFields.map((field, index) => {
              const done = isAnswered(field, answers[field.key]);
              const active = index === safeIndex;
              return (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-label={`Вопрос ${index + 1}: ${field.label}`}
                  aria-current={active}
                  title={field.label}
                  className={`h-1.5 rounded-full transition-all ${
                    active
                      ? "w-6 bg-lime-400"
                      : done
                        ? "w-1.5 bg-lime-400/50 hover:bg-lime-400"
                        : "w-1.5 bg-cream-100/20 hover:bg-cream-100/40"
                  }`}
                />
              );
            })}
          </div>

          {currentField.groupLabel ? (
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300">
              {currentField.groupLabel}
            </p>
          ) : null}

          <div className="mt-2">
            <h3 className="text-[17px] font-semibold leading-snug text-cream-100">
              {currentField.label} {currentField.required ? <span className="text-berry-400">*</span> : null}
            </h3>
            {currentField.helpText ? (
              <p className="mt-1 text-[11px] leading-relaxed text-cream-100/45">{currentField.helpText}</p>
            ) : null}
          </div>

          <div className="mt-3">{renderField(currentField)}</div>

          {serverMessage ? (
            <p className="mt-3 rounded-xl border border-berry-400/30 bg-berry-400/10 px-3 py-2 text-[11px] text-berry-400">
              {serverMessage}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn-ghost !px-3 !py-2 !text-xs"
              onClick={() => goToStep(safeIndex - 1)}
              disabled={safeIndex === 0}
            >
              ← Назад
            </button>
            {!currentField.required && !isLastStep ? (
              <button
                type="button"
                className="text-[11px] text-cream-100/45 underline-offset-2 hover:text-lime-300 hover:underline"
                onClick={() => goToStep(safeIndex + 1)}
              >
                Пропустить
              </button>
            ) : null}
            <button type="button" className="btn-primary ml-auto !px-4 !py-2 !text-xs" onClick={handleNext}>
              {isLastStep ? "Проверить ответ" : "Далее →"}
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-4 sm:px-5 sm:py-5">
          <div className="flex items-center justify-between text-[10px] text-cream-100/45">
            <span>
              Заполнено обязательных: {doneRequired} из {requiredFields.length}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-cream-100/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lime-400 to-gold-300 transition-all"
              style={{ width: `${Math.max(4, progress)}%` }}
            />
          </div>

          <div className="mt-4 space-y-4 sm:space-y-5">{fieldList(false)}</div>

          {serverMessage ? (
            <p className="mt-3 rounded-xl border border-berry-400/30 bg-berry-400/10 px-3 py-2 text-[11px] text-berry-400">
              {serverMessage}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="btn-primary w-full sm:w-auto" onClick={handlePreview}>
              Проверить ответ
            </button>
            <span className="text-[10px] text-cream-100/40">
              {isOrganizer ? "Ответы публикуются анонимно." : "Перед отправкой всё можно проверить."}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-1 border-t border-cream-100/10 bg-pine-950/30 px-4 py-2 text-[10px] text-cream-100/35">
        <span>🔒 Без имён и контактов — ответы анонимны</span>
        <span className="hidden sm:inline">
          {groups.length > 1 ? `Блоки: ${groups.filter(Boolean).join(" · ")}` : `Игрушка «${task.title.slice(0, 22)}…»`}
        </span>
      </div>
    </div>
  );
}

type FieldProps = {
  field: GameField;
  value: Answers[string];
  error?: string;
  onChange: (value: Answers[string]) => void;
  onToggle: (option: string) => void;
  onCardChange: (cardIndex: number, cardKey: string, value: string) => void;
  onCardKind: (cardIndex: number, kind: string) => void;
  onAddCard: () => void;
  onRemoveCard: (cardIndex: number) => void;
};

function FieldControl({ field, value, error, onChange, onToggle, onCardChange, onCardKind, onAddCard, onRemoveCard }: FieldProps) {
  const listValue = Array.isArray(value) && field.type !== "cards" ? (value as string[]) : [];
  const stringValue = typeof value === "string" || typeof value === "number" ? String(value) : "";

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
        <label className="field-label" htmlFor={`input-${field.key}`}>
          {field.label} {requiredIcon(field.required)}
        </label>
        {field.type === "rating" ? (
          <span className="text-[10px] text-cream-100/45">
            {field.numberMin} — {field.numberMax}
          </span>
        ) : null}
      </div>
      {field.helpText ? <p className="field-hint mb-2">{field.helpText}</p> : null}

      {field.type === "text" || field.type === "url" || field.type === "date" ? (
        <input
          id={`input-${field.key}`}
          className="input text-[16px] sm:text-[14px]"
          type={field.type === "date" ? "date" : field.type === "url" ? "url" : "text"}
          value={stringValue}
          placeholder={field.placeholder ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : null}

      {field.type === "textarea" ? (
        <textarea
          id={`input-${field.key}`}
          className="textarea min-h-[88px] resize-y text-[16px] sm:text-[14px]"
          rows={field.label.length > 60 ? 3 : 4}
          value={stringValue}
          placeholder={field.placeholder ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : null}

      {field.type === "radio" || field.type === "checkbox" || field.type === "checklist" ? (
        <div className={`grid gap-2 ${field.options.length > 4 ? "sm:grid-cols-2" : ""}`} role="group" aria-labelledby={`input-${field.key}`}>
          {field.options.map((option) => {
            const checked = field.type === "radio" ? stringValue === option : listValue.includes(option);
            return (
              <label key={option} className="option-tile">
                <input
                  type={field.type === "radio" ? "radio" : "checkbox"}
                  name={`input-${field.key}`}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#a8e063]"
                  checked={checked}
                  onChange={() => (field.type === "radio" ? onChange(option) : onToggle(option))}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      ) : null}

      {field.type === "rating" ? (
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: field.numberMax - field.numberMin + 1 }, (_, index) => field.numberMin + index).map(
            (score) => {
              const active = Number(stringValue) === score;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => onChange(active ? "" : score)}
                  aria-pressed={active}
                  className={`h-10 min-w-10 rounded-xl border px-2 text-sm font-semibold transition sm:h-9 sm:min-w-9 ${
                    active
                      ? "border-lime-400 bg-lime-400 text-pine-950"
                      : "border-cream-100/18 bg-cream-100/5 text-cream-100/70 hover:border-lime-400/60 hover:text-lime-300"
                  }`}
                >
                  {score}
                </button>
              );
            },
          )}
        </div>
      ) : null}

      {field.type === "cards" ? (
        <div className="space-y-3">
          {(Array.isArray(value) ? (value as CardValue[]) : []).map((card, cardIndex) => (
            <div key={cardIndex} className="rounded-xl border border-cream-100/14 bg-pine-900/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-300">
                  Карточка {cardIndex + 1}
                </p>
                {(Array.isArray(value) ? (value as CardValue[]).length : 0) > field.minCards ? (
                  <button
                    type="button"
                    onClick={() => onRemoveCard(cardIndex)}
                    className="text-[10px] text-cream-100/45 hover:text-berry-400"
                  >
                    удалить
                  </button>
                ) : null}
              </div>
              <div className="space-y-2.5">
                {field.cardFields.map((cardField) => {
                  const entry = String(card?.[cardField.key] ?? "");
                  return (
                    <div key={cardField.key}>
                      <label className="mb-1 block text-[11px] font-medium text-cream-100/75">
                        {cardField.label} {cardField.required ? <span className="text-berry-400">*</span> : null}
                      </label>
                      {cardField.type === "radio" && cardField.options ? (
                        <div className="flex flex-wrap gap-1.5">
                          {cardField.options.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => onCardKind(cardIndex, option)}
                              className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                                entry === option
                                  ? "border-lime-400 bg-lime-400/20 text-lime-300"
                                  : "border-cream-100/18 text-cream-100/65 hover:border-lime-400/50"
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      ) : cardField.type === "textarea" ? (
                        <textarea
                          className="textarea min-h-[64px] !text-[13px]"
                          rows={2}
                          value={entry}
                          placeholder={cardField.placeholder ?? ""}
                          onChange={(event) => onCardChange(cardIndex, cardField.key, event.target.value)}
                        />
                      ) : (
                        <input
                          className="input !text-[13px]"
                          type={cardField.type === "date" ? "date" : "text"}
                          value={entry}
                          placeholder={cardField.placeholder ?? ""}
                          onChange={(event) => onCardChange(cardIndex, cardField.key, event.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {(Array.isArray(value) ? (value as CardValue[]).length : 0) < field.maxCards ? (
            <button type="button" onClick={onAddCard} className="btn-ghost !py-1.5 !text-xs">
              + Добавить карточку
            </button>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="mt-1.5 text-[11px] font-medium text-berry-400">{error}</p> : null}
    </div>
  );
}
