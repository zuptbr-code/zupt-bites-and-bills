// The store hours (fonte da verdade, seção 8, "Horário da loja"). They only inform the
// customer: the Aberta / Fechada switch is still what turns the orders on and off.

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
