/**
 * Генерация и проверка игровых псевдонимов.
 * Модуль клиент-безопасен: используется и в форме участника, и на сервере.
 */

const ADJECTIVES = [
  "Мандариновый",
  "Снежный",
  "Праздничный",
  "Гирляндовый",
  "Хвойный",
  "Мятный",
  "Блестящий",
  "Полярный",
  "Сказочный",
  "Морозный",
  "Искристый",
  "Ледяной",
  "Звёздный",
  "Уютный",
  "Ватрушечный",
  "Пушистый",
  "Серебряный",
  "Какаовый",
  "Спиральный",
  "Мерцающий",
];

const NOUNS = [
  "Бэклог",
  "Аналитик",
  "Скрам-мастер",
  "Требователь",
  "Сторителлер",
  "Ресерчер",
  "Валидатор",
  "Снеговик",
  "Эльф",
  "Дедлайн",
  "Спринт",
  "Тестировщик",
  "Архитектор",
  "Медиатор",
  "Интегратор",
  "Беклог-Хранитель",
  "Документовед",
  "Дискавер",
  "Ретроспектор",
  "Снегопад",
];

export const ALIAS_MIN = 3;
export const ALIAS_MAX = 32;

export function generateAliasCandidate(): string {
  const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adjective} ${noun}`;
}

/** Схлопываем лишние пробелы и обрезаем края. */
export function normalizeAlias(raw: string): string {
  return (raw || "").replace(/\s+/g, " ").trim();
}

/**
 * Проверка формата псевдонима: буквы (кириллица/латиница), цифры, пробел, дефис.
 * Контакты и ссылки запрещены — псевдоним публичный.
 */
export function validateAliasFormat(raw: string): string | null {
  const alias = normalizeAlias(raw);
  if (!alias) return "Псевдоним не может быть пустым";
  if (alias.length < ALIAS_MIN) return `Минимум ${ALIAS_MIN} символа`;
  if (alias.length > ALIAS_MAX) return `Максимум ${ALIAS_MAX} символов`;
  if (!/^[A-Za-zА-Яа-яЁё0-9 \-]+$/.test(alias)) {
    return "Можно использовать буквы, цифры, пробел и дефис — без символов @, # и ссылок";
  }
  if (/(@|https?:|www\.|\.(ru|com|io)$)/i.test(alias)) {
    return "Пожалуйста, без контактов и ссылок: псевдоним видят все участники";
  }
  if (/\d{7,}/.test(alias)) {
    return "Похоже на телефон или номер — убери, пожалуйста, цифры";
  }
  if (alias.split(" ").filter(Boolean).length > 4) {
    return "Слишком длинный псевдоним — до 4 слов";
  }
  return null;
}
