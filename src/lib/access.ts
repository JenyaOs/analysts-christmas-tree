import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // без похожих символов (I, O, 0, 1)

/** Нормализация введённого кода: убираем разделители и приводим к верхнему регистру. */
export function normalizeAccessCode(raw: string): string {
  return (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Человекочитаемый вид: ELKA-7F3K-9Q2M. */
export function formatAccessCode(code: string | null | undefined): string {
  const normalized = normalizeAccessCode(code ?? "");
  if (!normalized) return "—";
  const body = normalized.replace(/^ELKA/, "");
  const chunks = body.match(/.{1,4}/g) ?? [];
  return ["ELKA", ...chunks].join("-");
}

/** Генерация нового кода доступа: 12 символов, из них 4 — префикс ELKA. */
export function generateAccessCode(): string {
  const bytes = randomBytes(8);
  let body = "";
  for (let i = 0; i < 8; i += 1) body += ALPHABET[bytes[i] % ALPHABET.length];
  return `ELKA${body}`;
}

export function isValidAccessCodeShape(raw: string): boolean {
  const normalized = normalizeAccessCode(raw);
  return normalized.length >= 8 && normalized.length <= 20;
}
