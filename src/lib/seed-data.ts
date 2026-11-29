import type { CardField, FieldCondition, FieldType } from "@/db/schema";

export type SeedField = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  group?: string;
  placeholder?: string;
  help?: string;
  options?: string[];
  condition?: FieldCondition;
  cardFields?: CardField[];
  minCards?: number;
  maxCards?: number;
  numberMin?: number;
  numberMax?: number;
  publish?: boolean;
};

export type SeedTask = {
  number: number;
  slug: string;
  title: string;
  week: number;
  weekTitle: string;
  tool: string;
  description: string;
  example?: string;
  dateLabel: string;
  publishAt: string;
  closesAt: string;
  manualState: "auto" | "open" | "closed";
  points: number;
  fields: SeedField[];
};

// Приём ответов закрывается в 00:00 МСК после 25 декабря (26.12 00:00 MSK).
const CLOSES_AT = "2026-12-26T00:00:00+03:00";

/**
 * Какие поля не показываются другим участникам.
 * В заданиях с обратной связью наружу выносим только идеи, остальное — служебная аналитика.
 */
export const HIDDEN_FIELD_KEYS: Record<string, string[]> = {
  "vebinary-kogo-pozovyom-v-2027": ["attended", "webinar_score", "liked", "improve", "topics", "format", "experts"],
  "kvizy-i-kvesty-proverim-analiticheskuyu-smekalku": ["participated", "liked", "improve", "formats"],
  "knizhnaya-polka-analitika": ["attended", "club_score", "liked", "improve", "topics", "format", "readiness"],
  "god-v-nashej-sisteme": ["memory", "thanks", "value", "participation", "involvement", "year_score", "one_word"],
};

const WEEK_TITLES: Record<number, string> = {
  1: "Неделя 1. Загадываем желания и ищем причины",
  2: "Неделя 2. Подводим итоги и автоматизируем хлопоты",
  3: "Неделя 3. Ищем баги, выбираем подарки и книги",
  4: "Неделя 4. Строим планы и благодарим друг друга",
};

function task(
  number: number,
  slug: string,
  title: string,
  week: number,
  tool: string,
  dateLabel: string,
  publishDate: string,
  description: string,
  fields: SeedField[],
  extra: Partial<SeedTask> = {},
): SeedTask {
  return {
    number,
    slug,
    title,
    week,
    weekTitle: WEEK_TITLES[week],
    tool,
    dateLabel,
    // Открытие задания — по календарю, ровно в 00:00 по московскому времени.
    publishAt: `${publishDate}T00:00:00+03:00`,
    closesAt: CLOSES_AT,
    manualState: "auto",
    points: 10,
    description: description.trim(),
    fields,
    ...extra,
  };
}

export const seedTasks: SeedTask[] = [
  task(
    1,
    "tehnicheskoe-zadanie-dedu-morozu",
    "Техническое задание Деду Морозу",
    1,
    "User Story + Acceptance Criteria",
    "30 ноября, понедельник",
    "2026-11-30",
    `Дед Мороз уже готовится к новогодней ночи и принимает последние заявки. Но аналитики знают: даже самое заветное желание нужно правильно сформулировать, чтобы результат соответствовал ожиданиям!

Представь, что тебе нужно составить техническое задание на исполнение своего новогоднего желания. Чем точнее требования, тем меньше шансов получить вместо отдыха новый рабочий проект.`,
    [
      {
        key: "user_story",
        label: "User Story",
        type: "textarea",
        required: true,
        group: "Требования к желанию",
        placeholder: "Как ..., я хочу ..., чтобы ...",
        help: "Сформулируй желание по шаблону: «Как ..., я хочу ..., чтобы ...».",
      },
      {
        key: "acceptance_criteria",
        label: "Критерии приёмки (Acceptance Criteria)",
        type: "textarea",
        required: true,
        group: "Требования к желанию",
        placeholder: "По каким признакам ты поймёшь, что желание исполнено?",
      },
      {
        key: "constraints",
        label: "Ограничения и исключения",
        type: "textarea",
        required: false,
        group: "Требования к желанию",
        placeholder: "Что точно не должно произойти?",
        help: "Необязательное поле.",
      },
    ],
    {
      example: `User Story: Как человек, который много работает, я хочу провести неделю без рабочих сообщений, чтобы полноценно отдохнуть.
Acceptance Criteria: ни одного рабочего звонка, уведомления и срочной задачи.
Ограничение: не предлагать мне «просто проверить почту».`,
    },
  ),
  task(
    2,
    "5-pochemu-kuda-ischezaet-novogodnee-nastroenie",
    "5 почему: куда исчезает новогоднее настроение?",
    1,
    "Root Cause Analysis, метод «5 почему»",
    "2 декабря, среда",
    "2026-12-02",
    `До Нового года остаётся всё меньше времени, а праздничное настроение почему-то не спешит появляться. Ёлка ещё не наряжена, подарки не куплены, список дел растёт быстрее сугробов.

Пора провести расследование! Выбери одну проблему и докопайся до её первопричины с помощью метода «5 почему». Возможно, дело совсем не в отсутствии снега за окном.`,
    [
      {
        key: "problem",
        label: "Выбери проблему",
        type: "radio",
        required: true,
        group: "Проблема",
        options: [
          "Нет новогоднего настроения",
          "Не успеваю подготовиться к празднику",
          "Не могу выбрать подарки",
          "Не хватает времени на отдых",
          "Слишком много дел перед Новым годом",
          "Другое",
        ],
      },
      {
        key: "problem_other",
        label: "Опиши свою проблему",
        type: "text",
        required: true,
        group: "Проблема",
        condition: { fieldKey: "problem", op: "equals", values: ["Другое"] },
        placeholder: "Например: не могу выбрать ёлку",
      },
      {
        key: "why_1",
        label: "Почему № 1",
        type: "textarea",
        required: true,
        group: "5 почему",
        placeholder: "Почему возникла эта проблема?",
      },
      { key: "why_2", label: "Почему № 2", type: "textarea", required: true, group: "5 почему", placeholder: "Почему возникла причина из предыдущего ответа?" },
      { key: "why_3", label: "Почему № 3", type: "textarea", required: true, group: "5 почему" },
      { key: "why_4", label: "Почему № 4", type: "textarea", required: true, group: "5 почему" },
      { key: "why_5", label: "Почему № 5", type: "textarea", required: true, group: "5 почему" },
      {
        key: "root_cause",
        label: "Первопричина",
        type: "textarea",
        required: true,
        group: "Выводы",
        placeholder: "Что на самом деле вызывает проблему?",
      },
      {
        key: "solution",
        label: "Предлагаемое решение",
        type: "textarea",
        required: true,
        group: "Выводы",
        placeholder: "Что можно изменить, чтобы ситуация улучшилась?",
      },
    ],
  ),
  task(
    3,
    "vebinary-kogo-pozovyom-v-2027",
    "Вебинары: кого позовём в 2027?",
    1,
    "Обратная связь, сбор требований",
    "4 декабря, пятница",
    "2026-12-04",
    `В этом году мы вместе слушали экспертов, разбирали кейсы и открывали для себя новые профессиональные горизонты. Самое время достать аналитический блокнот и решить, какими будут наши встречи в следующем году!

Сначала оценим, что получилось в 2026-м, а затем поможем сформировать программу вебинаров на 2027 год.`,
    [
      {
        key: "attended",
        label: "Участвовал(а) ли ты в вебинарах сообщества в этом году?",
        type: "radio",
        required: true,
        group: "Блок 1. Оцениваем текущий формат",
        options: ["Регулярно", "Несколько раз", "Один раз", "Не участвовал(а)"],
      },
      {
        key: "webinar_score",
        label: "Насколько тебе понравился формат вебинаров?",
        type: "rating",
        required: true,
        group: "Блок 1. Оцениваем текущий формат",
        numberMin: 1,
        numberMax: 10,
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "liked",
        label: "Что особенно понравилось?",
        type: "checkbox",
        required: false,
        group: "Блок 1. Оцениваем текущий формат",
        options: [
          "Темы и актуальность",
          "Эксперты и спикеры",
          "Практические примеры и кейсы",
          "Возможность задавать вопросы",
          "Общение с участниками",
          "Другое",
        ],
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "improve",
        label: "Чего не хватало или что хотелось бы изменить?",
        type: "textarea",
        required: false,
        group: "Блок 1. Оцениваем текущий формат",
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "topics",
        label: "Какие направления и темы тебе интересны?",
        type: "checkbox",
        required: true,
        group: "Блок 2. Планируем 2027 год",
        options: [
          "Бизнес-анализ",
          "Системный анализ",
          "Продуктовый подход",
          "Архитектура и проектирование",
          "Data Science и ML",
          "AI и автоматизация",
          "Карьера и профессиональное развитие",
          "Soft skills и коммуникации",
          "Личный бренд",
          "Другое",
        ],
      },
      {
        key: "format",
        label: "Какой формат тебе ближе?",
        type: "radio",
        required: true,
        group: "Блок 2. Планируем 2027 год",
        options: ["Практический вебинар", "Мастер-класс", "Разбор реального кейса", "Интервью с экспертом", "Дискуссия", "Воркшоп"],
      },
      {
        key: "experts",
        label: "Кого из экспертов или практиков ты хотел(а) бы увидеть в сообществе?",
        type: "text",
        required: false,
        group: "Блок 2. Планируем 2027 год",
        help: "Имя, должность или ссылка — необязательно.",
      },
      {
        key: "theme",
        label: "Какую конкретную тему или вопрос обязательно стоит разобрать?",
        type: "textarea",
        required: false,
        group: "Блок 2. Планируем 2027 год",
      },
    ],
  ),
  task(
    4,
    "ot-hotelki-do-rezultata-trassirovka-goda",
    "От хотелки до результата: трассировка года",
    2,
    "Traceability Matrix + Lessons Learned",
    "7 декабря, понедельник",
    "2026-12-07",
    `В начале года у каждого из нас были планы, желания и большие ожидания. Что-то получилось реализовать, что-то изменилось по пути, а какие-то цели так и остались в бэклоге.

Давай проследим путь от первоначальных намерений до сегодняшних результатов. А затем представим, что у нас есть возможность отправить одно сообщение себе в январь 2026 года. Что бы ты посоветовал(а) себе тогдашнему?`,
    [
      { key: "goal", label: "Цель или желание на 2026 год", type: "text", required: true, group: "Трассировка", placeholder: "Чего ты хотел(а) достичь?" },
      { key: "need", label: "Исходная потребность", type: "textarea", required: true, group: "Трассировка", placeholder: "Почему эта цель была для тебя важна?" },
      { key: "planned", label: "Что планировал(а) сделать?", type: "textarea", required: true, group: "Трассировка", placeholder: "Основные действия или этапы." },
      { key: "result", label: "Что получилось в итоге?", type: "textarea", required: true, group: "Трассировка", placeholder: "Фактический результат." },
      {
        key: "status",
        label: "Статус цели",
        type: "radio",
        required: true,
        group: "Трассировка",
        options: ["Реализована", "Частично реализована", "В процессе", "Отложена", "Потеряла актуальность"],
      },
      { key: "factors", label: "Что помогло или помешало достичь результата?", type: "textarea", required: true, group: "Lessons Learned" },
      {
        key: "advice",
        label: "Совет себе в начало 2026 года",
        type: "textarea",
        required: true,
        group: "Письмо себе",
        placeholder: "Привет, я из января 2026-го! Хочу тебе кое-что сказать перед началом этого года…",
        help: "Что бы ты сказал(а) себе, зная всё, что знаешь сейчас?",
      },
    ],
  ),
  task(
    5,
    "delegiruj-robotu-avtomatizaciya-goda",
    "Делегируй роботу: автоматизация года",
    2,
    "AS IS / TO BE",
    "9 декабря, среда",
    "2026-12-09",
    `Представь, что у тебя появился личный новогодний эльф — исполнительный, не устаёт и никогда не просит перенести дедлайн. Какую рутинную задачу ты поручишь ему первой?

Найди один повторяющийся процесс в работе или повседневной жизни и предложи, как его можно автоматизировать. Пусть в 2027 году роботы делают скучное, а люди занимаются интересным!`,
    [
      { key: "task_name", label: "Название задачи", type: "text", required: true, group: "AS IS", placeholder: "Что приходится регулярно делать?" },
      { key: "as_is", label: "AS IS — как это происходит сейчас?", type: "textarea", required: true, group: "AS IS" },
      { key: "pain", label: "Что отнимает больше всего времени или вызывает сложности?", type: "textarea", required: true, group: "AS IS" },
      { key: "to_be", label: "TO BE — как должен выглядеть процесс после автоматизации?", type: "textarea", required: true, group: "TO BE" },
      { key: "tool", label: "Чем можно автоматизировать?", type: "text", required: true, group: "TO BE", placeholder: "Инструмент, сервис, бот, AI или другое решение" },
      {
        key: "effect",
        label: "Ожидаемый эффект",
        type: "checkbox",
        required: true,
        group: "TO BE",
        options: ["Экономия времени", "Снижение количества ошибок", "Уменьшение ручной работы", "Ускорение процесса", "Другое"],
      },
    ],
  ),
  task(
    6,
    "kvizy-i-kvesty-proverim-analiticheskuyu-smekalku",
    "Квизы и квесты: проверим аналитическую смекалку",
    2,
    "Обратная связь, сбор идей",
    "11 декабря, пятница",
    "2026-12-11",
    `В этом году мы не только работали, но и играли: проверяли смекалку, решали задачки и участвовали в активностях сообщества. Давай вспомним, что было особенно весело, и придумаем, чем удивить друг друга в следующем году!`,
    [
      {
        key: "participated",
        label: "Участвовал(а) ли ты в квизах и квестах сообщества в этом году?",
        type: "radio",
        required: true,
        group: "Вспоминаем 2026",
        options: ["Да, участвовал(а)", "Нет, но хотел(а) бы", "Не интересуюсь таким форматом"],
      },
      { key: "liked", label: "Что тебе понравилось в проведённых активностях?", type: "textarea", required: false, group: "Вспоминаем 2026" },
      { key: "improve", label: "Что хотелось бы улучшить?", type: "textarea", required: false, group: "Вспоминаем 2026" },
      {
        key: "formats",
        label: "Какие форматы тебе интересны?",
        type: "checkbox",
        required: true,
        group: "Планируем 2027",
        options: [
          "Командные квизы",
          "Индивидуальные интеллектуальные задания",
          "Онлайн-квесты",
          "Разборы кейсов и бизнес-ситуаций",
          "Игры на логику и эрудицию",
          "Профессиональные симуляции",
          "Другое",
        ],
      },
      { key: "idea", label: "Какую игру или активность ты предложил(а) бы провести в 2027 году?", type: "textarea", required: true, group: "Планируем 2027" },
    ],
  ),
  task(
    7,
    "v-moej-zhizni-obnaruzhen-bag",
    "В моей жизни обнаружен баг!",
    3,
    "Bug Report",
    "14 декабря, понедельник",
    "2026-12-14",
    `В преддверии Нового года самое время провести тестирование собственной жизни. Возможно, обнаружится давно известный баг: кофе заканчивается быстрее, чем рабочий день, выходные пролетают за секунду, а обещание «лечь пораньше» снова не выполнено.

Оформи баг-репорт на одну забавную или вполне серьёзную особенность своей повседневной жизни. Главное — без критических последствий для окружающих!`,
    [
      { key: "bug_title", label: "Название бага", type: "text", required: true, group: "Баг-репорт", placeholder: "Коротко и с юмором" },
      { key: "environment", label: "Environment", type: "textarea", required: true, group: "Баг-репорт", placeholder: "В каких условиях проявляется проблема?" },
      { key: "steps", label: "Steps to Reproduce", type: "textarea", required: true, group: "Баг-репорт", placeholder: "Шаги для воспроизведения" },
      { key: "actual", label: "Actual Result", type: "textarea", required: true, group: "Баг-репорт", placeholder: "Что происходит на самом деле?" },
      { key: "expected", label: "Expected Result", type: "textarea", required: true, group: "Баг-репорт", placeholder: "Как должно работать?" },
      { key: "priority", label: "Приоритет", type: "radio", required: true, group: "Баг-репорт", options: ["Critical", "High", "Medium", "Low"] },
      { key: "fix", label: "Предлагаемое исправление", type: "textarea", required: false, group: "Баг-репорт", placeholder: "Как можно устранить баг?" },
    ],
  ),
  task(
    8,
    "podarok-gotov-k-relizu",
    "Подарок готов к релизу?",
    3,
    "Brainstorming + Definition of Ready",
    "16 декабря, среда",
    "2026-12-16",
    `До Нового года осталось совсем немного, а список подарков всё ещё не закрыт? Не паникуем! Включаем режим аналитика: собираем требования, генерируем идеи, оцениваем ограничения и выбираем решение, готовое к релизу.

Твоя задача — придумать три варианта подарка, выбрать лучший и проверить, можно ли уже отправлять его на праздничную упаковку.`,
    [
      { key: "recipient", label: "Для кого выбираем подарок?", type: "text", required: true, group: "Блок 1. Собираем требования", placeholder: "Например: друг, коллега, родственник" },
      { key: "interests", label: "Что известно об интересах и предпочтениях получателя?", type: "textarea", required: true, group: "Блок 1. Собираем требования" },
      { key: "budget", label: "Бюджет — до какой суммы выбираем подарок?", type: "text", required: true, group: "Блок 1. Собираем требования", placeholder: "Например: до 5 000 ₽" },
      {
        key: "ideas",
        label: "Три идеи подарка",
        type: "cards",
        required: true,
        group: "Блок 2. Генерируем идеи",
        help: "Классический, неожиданный и креативный варианты — по одной карточке на идею.",
        minCards: 3,
        maxCards: 3,
        cardFields: [
          { key: "kind", label: "Тип идеи", type: "radio", required: true, options: ["Классический вариант", "Неожиданный вариант", "Креативный вариант"] },
          { key: "title", label: "Идея подарка", type: "text", required: true, placeholder: "Что именно дарим" },
          { key: "description", label: "Почему подойдёт", type: "textarea", required: true },
        ],
      },
      {
        key: "chosen",
        label: "Какой вариант выбираешь?",
        type: "radio",
        required: true,
        group: "Блок 3. Выбираем решение",
        options: ["Классический", "Неожиданный", "Креативный"],
      },
      { key: "rationale", label: "Почему этот вариант лучше остальных?", type: "textarea", required: true, group: "Блок 3. Выбираем решение" },
      {
        key: "dor",
        label: "Definition of Ready — проверь выбранную идею",
        type: "checklist",
        required: true,
        group: "Блок 4. Definition of Ready",
        options: [
          "Учтены интересы и предпочтения получателя",
          "Подарок укладывается в бюджет",
          "Подарок можно приобрести или подготовить вовремя",
          "Продумано, как его вручить",
          "Есть запасной вариант на случай, если основной недоступен",
        ],
      },
      {
        key: "release_status",
        label: "Итоговый статус",
        type: "radio",
        required: true,
        group: "Блок 4. Definition of Ready",
        options: ["Ready for Release — подарок готов!", "Need More Info — нужно уточнить детали", "Blocked — есть препятствия для реализации"],
      },
    ],
  ),
  task(
    9,
    "knizhnaya-polka-analitika",
    "Книжная полка аналитика",
    3,
    "Обратная связь, обмен знаниями",
    "18 декабря, пятница",
    "2026-12-18",
    `За год на нашей книжной полке наверняка появилось немало интересного: книги, которые помогли посмотреть на привычные вещи иначе, статьи, которые хотелось сохранить, и обсуждения, после которых возникали новые идеи.

Давай вспомним книжные клубы этого года и вместе соберём список чтения на 2027-й. Возможно, именно твоя рекомендация станет для кого-то началом большого профессионального открытия!`,
    [
      {
        key: "attended",
        label: "Участвовал(а) ли ты в книжных клубах сообщества в этом году?",
        type: "radio",
        required: true,
        group: "Блок 1. Оцениваем книжные клубы в этом году",
        options: ["Регулярно", "Несколько раз", "Один раз", "Не участвовал(а)"],
      },
      {
        key: "club_score",
        label: "Насколько тебе понравился формат книжных клубов?",
        type: "rating",
        required: true,
        group: "Блок 1. Оцениваем книжные клубы в этом году",
        numberMin: 1,
        numberMax: 10,
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "liked",
        label: "Что было наиболее интересным и полезным?",
        type: "checkbox",
        required: false,
        group: "Блок 1. Оцениваем книжные клубы в этом году",
        options: ["Выбор книг и материалов", "Обсуждение прочитанного", "Обмен опытом и мнениями", "Практическое применение идей", "Общение с участниками", "Другое"],
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "improve",
        label: "Чего не хватало или что хотелось бы изменить?",
        type: "textarea",
        required: false,
        group: "Блок 1. Оцениваем книжные клубы в этом году",
        condition: { fieldKey: "attended", op: "notEquals", values: ["Не участвовал(а)"] },
      },
      {
        key: "topics",
        label: "Какие темы и направления тебе интересны?",
        type: "checkbox",
        required: true,
        group: "Блок 2. Планируем книжные клубы в 2027 году",
        options: [
          "Бизнес-анализ и системный анализ",
          "Архитектура и проектирование",
          "Продуктовый подход",
          "Data Science и ML",
          "AI и автоматизация",
          "Soft skills и коммуникации",
          "Управление и лидерство",
          "Художественная литература",
          "Другое",
        ],
      },
      {
        key: "format",
        label: "Какой формат участия тебе удобнее?",
        type: "radio",
        required: true,
        group: "Блок 2. Планируем книжные клубы в 2027 году",
        options: ["Читаем одну книгу целиком", "Обсуждаем отдельные главы", "Разбираем статьи и короткие материалы", "Читаем заранее, встречаемся для обсуждения", "Совместно читаем и обсуждаем на встречах"],
      },
      {
        key: "book",
        label: "Какую книгу или материал ты хотел(а) бы предложить для следующего клуба?",
        type: "textarea",
        required: false,
        group: "Блок 2. Планируем книжные клубы в 2027 году",
        placeholder: "Название, автор и ссылка, если есть",
      },
      {
        key: "readiness",
        label: "Готов(а) ли ты выступить ведущим обсуждения или предложить книгу для клуба?",
        type: "radio",
        required: true,
        group: "Блок 2. Планируем книжные клубы в 2027 году",
        options: ["Да, готов(а) провести встречу", "Могу предложить книгу или материал", "Пока хочу быть участником"],
      },
    ],
  ),
  task(
    10,
    "roadmap-moej-zhizni-na-2027",
    "Roadmap моей жизни на 2027",
    4,
    "SMART + KPI + Roadmap",
    "21 декабря, понедельник",
    "2026-12-21",
    `Новый год — время не только загадывать желания, но и превращать их в планы. Пока Дед Мороз готовит сани, давай подготовим собственную дорожную карту на 2027 год.

Выбери одну важную цель и распиши маршрут к ней: от первого шага в январе до результата, которым можно будет гордиться в конце года.`,
    [
      { key: "goal", label: "Моя главная цель на 2027 год", type: "text", required: true, group: "Цель", placeholder: "Одна важная цель" },
      { key: "importance", label: "Почему эта цель важна для меня?", type: "textarea", required: true, group: "Цель" },
      { key: "success", label: "Как я пойму, что достиг(ла) результата?", type: "textarea", required: true, group: "Цель", placeholder: "Критерий успеха" },
      { key: "kpi", label: "KPI — какой показатель поможет отслеживать прогресс?", type: "text", required: true, group: "Цель" },
      {
        key: "steps",
        label: "Три основных шага к цели",
        type: "cards",
        required: true,
        group: "Roadmap",
        minCards: 3,
        maxCards: 3,
        cardFields: [
          { key: "step", label: "Шаг", type: "text", required: true },
          { key: "detail", label: "Что именно сделаю", type: "textarea", required: false },
        ],
      },
      { key: "first_result", label: "Когда планирую получить первый результат?", type: "date", required: true, group: "Roadmap" },
      { key: "risks", label: "Что может помешать?", type: "textarea", required: false, group: "Roadmap", placeholder: "Основные риски" },
      { key: "first_step", label: "Мой первый шаг в январе", type: "textarea", required: true, group: "Roadmap" },
    ],
  ),
  task(
    11,
    "spasibo-chto-byl-chastyu-moej-sistemy",
    "Спасибо, что был частью моей системы",
    4,
    "Appreciation / Feedback",
    "23 декабря, среда",
    "2026-12-23",
    `Ни одна система не работает сама по себе — за каждым хорошим результатом стоят люди. Коллеги, которые помогли разобраться в сложной задаче, поддержали в трудный момент, поделились знаниями или просто сделали рабочий день чуточку лучше.

Перед праздниками самое время сказать им спасибо. Оставь тёплое послание человеку, чей вклад в этом году был для тебя особенно важен.

Важно: не указывать имя адресата без его согласия. Ответы публикуются анонимно.`,
    [
      { key: "reason", label: "За что ты хочешь поблагодарить?", type: "text", required: true, group: "Послание" },
      { key: "contribution", label: "Что именно сделал этот человек? Какой его вклад запомнился?", type: "textarea", required: true, group: "Послание" },
      { key: "message", label: "Твоё послание благодарности", type: "textarea", required: true, group: "Послание", placeholder: "Напиши несколько тёплых слов" },
      { key: "wish", label: "Пожелание на 2027 год", type: "textarea", required: false, group: "Послание" },
    ],
  ),
  task(
    12,
    "god-v-nashej-sisteme",
    "Год в нашей системе: спасибо, что был частью Комьюнити аналитиков S7!",
    4,
    "Retrospective (Keep / Improve / Add) + Appreciation",
    "25 декабря, пятница",
    "2026-12-25",
    `Вот и подходит к концу 2026 год! За это время мы вместе учились, делились опытом, обсуждали идеи, проводили встречи, играли и помогали друг другу становиться лучше.

Любое сообщество — это прежде всего люди, их энергия, идеи и желание создавать что-то вместе. Поэтому сегодня предлагаем остановиться, оглянуться назад, сказать друг другу спасибо и подумать, каким мы хотим видеть Комьюнити аналитиков S7 в 2027 году.

Возможно, именно твоя идея станет началом чего-то большого. А может быть, ты захочешь не просто наблюдать, а стать частью команды, которая воплотит её в жизнь!`,
    [
      { key: "memory", label: "Что тебе больше всего запомнилось в жизни сообщества в этом году?", type: "textarea", required: true, group: "Блок 1. Вспоминаем 2026 год" },
      { key: "thanks", label: "За что ты хотел(а) бы поблагодарить сообщество или его участников?", type: "textarea", required: true, group: "Блок 1. Вспоминаем 2026 год" },
      { key: "value", label: "Какой вклад сообщества оказался для тебя наиболее ценным?", type: "textarea", required: true, group: "Блок 1. Вспоминаем 2026 год" },
      {
        key: "keep",
        label: "KEEP — что стоит сохранить?",
        type: "textarea",
        required: true,
        group: "Блок 2. Ретроспектива",
        placeholder: "Какие активности, форматы и традиции обязательно нужно продолжить?",
      },
      {
        key: "improve",
        label: "IMPROVE — что стоит улучшить?",
        type: "textarea",
        required: true,
        group: "Блок 2. Ретроспектива",
        placeholder: "Что можно сделать интереснее, удобнее или полезнее?",
      },
      {
        key: "add",
        label: "ADD — что нового добавить?",
        type: "textarea",
        required: true,
        group: "Блок 2. Ретроспектива",
        placeholder: "Какие идеи, активности или направления ты хотел(а) бы видеть в 2027 году?",
      },
      {
        key: "participation",
        label: "Готов(а) ли ты активно участвовать в реализации новых идей и развитии сообщества в 2027 году?",
        type: "radio",
        required: true,
        group: "Блок 3. Вместе в 2027 год!",
        options: [
          "Да! Хочу быть активным участником и помогать реализовывать идеи",
          "Готов(а) подключаться к отдельным инициативам",
          "Могу выступать экспертом, спикером или наставником",
          "Хочу предложить собственную инициативу",
          "Пока планирую оставаться участником и следить за активностями",
        ],
      },
      {
        key: "involvement",
        label: "Если готов(а) подключиться, в чём именно хотел(а) бы участвовать?",
        type: "checkbox",
        required: false,
        group: "Блок 3. Вместе в 2027 год!",
        options: [
          "Организация мероприятий",
          "Проведение вебинаров и мастер-классов",
          "Книжные клубы и профессиональные дискуссии",
          "Игры, квизы и другие активности",
          "Развитие контента и рубрик",
          "Наставничество и помощь начинающим аналитикам",
          "Развитие самого сообщества и новых инициатив",
          "Другое",
        ],
      },
      { key: "idea", label: "Есть ли идея, которую ты хотел(а) бы реализовать вместе с Комьюнити аналитиков S7?", type: "textarea", required: false, group: "Блок 3. Вместе в 2027 год!" },
      {
        key: "year_score",
        label: "Оцени 2026 год в сообществе",
        type: "rating",
        required: true,
        group: "Блок 4. Напоследок",
        numberMin: 1,
        numberMax: 10,
      },
      { key: "one_word", label: "Опиши Комьюнити аналитиков S7 одним словом", type: "text", required: true, group: "Блок 4. Напоследок" },
    ],
    { points: 15 },
  ),
];
