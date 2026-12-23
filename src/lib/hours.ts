// The store hours (fonte da verdade, seção 8, "Horário da loja"). From Etapa 36 (seção
// 16.10) the store opens and closes by them; the Aberta / Fechada switch holds until the
// next time the hours would change.

export type DayHours = {
  open: boolean;
  /** "HH:MM", or "" when the store has not typed it. */
  from: string;
  to: string;
};

/** Seven days, Monday first. */
export type WeekHours = DayHours[];

export const dayNames = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;

export const OPEN_FROM = "08:00";
export const OPEN_TO = "18:00";

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Where a date falls in the week, Monday being 0. */
export function dayIndex(date: Date) {
  return (date.getDay() + 6) % 7;
}

/** Every day closed and empty: what the Horário screen starts from when nothing is saved. */
export function emptyWeek(): WeekHours {
  return dayNames.map(() => ({ open: false, from: "", to: "" }));
}

/** Turning a day on: an empty day starts at 08:00 and 18:00. */
export function switchDay(day: DayHours, open: boolean): DayHours {
  if (!open) return { ...day, open: false };
  return { open: true, from: day.from || OPEN_FROM, to: day.to || OPEN_TO };
}

/** "Repetir em todos os dias": Monday's hours go to every other day. */
export function repeatMonday(week: WeekHours): WeekHours {
  const monday = week[0] ?? { open: false, from: "", to: "" };
  return week.map(() => ({ ...monday }));
}

/** The message for a day, or null when it is right. A closed day is always right. */
export function checkDay(day: DayHours) {
  if (!day.open) return null;
  if (!timePattern.test(day.from) || !timePattern.test(day.to)) {
    return "Digite a hora de abrir e a de fechar.";
  }
  // Closing earlier than opening means after midnight (18:00 às 02:00).
  if (day.from === day.to) return "A hora de fechar precisa ser diferente da de abrir.";
  return null;
}

/** One message per day (null where the day is right). */
export function checkWeek(week: WeekHours) {
  return week.map(checkDay);
}

export function weekIsRight(week: WeekHours) {
  return week.length === 7 && checkWeek(week).every((error) => error === null);
}

/** "18:00 às 23:30" or "fechado". */
export function dayText(day: DayHours) {
  return day.open ? `${day.from} às ${day.to}` : "fechado";
}

/** "Hoje: 18:00 às 23:30" or "Hoje: fechado"; null when the store has no hours saved. */
export function todayText(hours: WeekHours | null, date: Date) {
  const day = hours?.[dayIndex(date)];
  return day ? `Hoje: ${dayText(day)}` : null;
}

/** A saved week read back, or null when it is missing or damaged. */
export function readWeek(value: unknown): WeekHours | null {
  if (!Array.isArray(value) || value.length !== 7) return null;
  const week = value.map((one) => {
    const day: Partial<Record<keyof DayHours, unknown>> =
      typeof one === "object" && one !== null ? one : {};
    return {
      open: day.open === true,
      from: typeof day.from === "string" ? day.from : "",
      to: typeof day.to === "string" ? day.to : "",
    };
  });
  return weekIsRight(week) ? week : null;
}

// ---- Etapa 36: abrir e fechar pelo horário ----

const DAY_MS = 24 * 60 * 60 * 1000;

/** The open stretches of the hours, as times, from the day before a date to 8 days after. */
function stretches(hours: WeekHours, now: Date) {
  const list: { from: number; to: number }[] = [];
  for (let offset = -1; offset <= 8; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const day = hours[dayIndex(date)];
    if (!day?.open || checkDay(day) !== null) continue;
    const at = (time: string) => {
      const [hour = 0, minute = 0] = time.split(":").map(Number);
      return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute).getTime();
    };
    const from = at(day.from);
    let to = at(day.to);
    // Closing earlier than opening means after midnight (18:00 às 02:00).
    if (to <= from) to += DAY_MS;
    list.push({ from, to });
  }
  return list;
}

/** Open by the hours at that moment: the time to open counts, the time to close does not. */
export function openByHours(hours: WeekHours, now: Date) {
  const time = now.getTime();
  return stretches(hours, now).some((one) => time >= one.from && time < one.to);
}

/** The next moment the hours open or close the store, or null when they never change. */
export function nextHoursChange(hours: WeekHours, now: Date) {
  const open = openByHours(hours, now);
  const moments = stretches(hours, now)
    .flatMap((one) => [one.from, one.to])
    .filter((time) => time > now.getTime())
    .sort((a, b) => a - b);
  const next = moments.find((time) => openByHours(hours, new Date(time)) !== open);
  return next === undefined ? null : new Date(next);
}

const weekDayNames = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

/** "às 18:00", "amanhã às 18:00" or "terça às 18:00", from the day of now. */
export function whenText(moment: Date, now: Date) {
  const time = `${String(moment.getHours()).padStart(2, "0")}:${String(moment.getMinutes()).padStart(2, "0")}`;
  const startOf = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOf(moment) - startOf(now)) / DAY_MS);
  if (days <= 0) return `às ${time}`;
  if (days === 1) return `amanhã às ${time}`;
  return `${weekDayNames[dayIndex(moment)] ?? ""} às ${time}`;
}

/**
 * Polimento 6 (7.40): what a closed store page says about opening: "Abre hoje às 18:00",
 * "Abre amanhã às 08:00" or "Abre segunda às 08:00".
 */
export function opensText(moment: Date, now: Date) {
  const when = whenText(moment, now);
  return `Abre ${when.startsWith("às") ? `hoje ${when}` : when}`;
}

/**
 * Polimento 11 (7.45): what an open store says about closing: "Fecha às 18:00". Closing after
 * midnight is the same night: "Fecha às 02:00"; later than that: "Fecha amanhã às 14:00".
 */
export function closesText(moment: Date, now: Date) {
  const when = whenText(moment, now);
  const sameNight = when.startsWith("amanhã ") && moment.getHours() < 6;
  return `Fecha ${sameNight ? when.slice("amanhã ".length) : when}`;
}
