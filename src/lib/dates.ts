// Dates of the orders (fonte da verdade, seção 14.8, "Data completa do pedido"). Pure functions
// with no other imports, so the sample data can use them too.

const months = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const two = (value: number) => value.toString().padStart(2, "0");

export function clockTime(date: Date) {
  return `${two(date.getHours())}:${two(date.getMinutes())}`;
}

/** "19:10" plus 25 minutes is "19:35"; it wraps after midnight. */
export function addMinutes(time: string, minutes: number) {
  const [hours = 0, mins = 0] = time.split(":").map(Number);
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
  return `${two(Math.floor(total / 60))}:${two(total % 60)}`;
}

/** "19 de dezembro": how the app and the Painel da loja show a day. */
export function dateLabel(date: Date) {
  return `${date.getDate()} de ${months[date.getMonth()]}`;
}

/** "12 dez": the day of an older notice. */
export function shortDate(date: Date) {
  return `${date.getDate()} ${months[date.getMonth()]?.slice(0, 3)}`;
}

/** The full day (day, month and year) an order was placed, as "2026-12-19". */
export function dayKey(date: Date) {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** The same clock time, some days before (negative) or after. */
export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * The full day of an order saved before Etapa 17, from the day it showed: "Hoje" is the day
 * the app opens; "12 de dezembro" takes this year, or last year when December has not come yet.
 */
export function dayFromLabel(label: string, now: Date) {
  const match = /^(\d{1,2}) de (\p{L}+)$/u.exec(label.trim());
  const month = match ? months.indexOf(match[2]?.toLowerCase() ?? "") : -1;
  if (!match || month < 0) return dayKey(now);
  const year = month > now.getMonth() ? now.getFullYear() - 1 : now.getFullYear();
  return `${year}-${two(month + 1)}-${two(Number(match[1]))}`;
}

/** "2026-11" becomes "novembro de 2026": the month of a commission closing (Etapa 20). */
export function monthLabel(month: string) {
  const [year, number = 0] = month.split("-").map(Number);
  return `${months[number - 1] ?? month} de ${year}`;
}

/** The given day of the month after ("2026-11" and 10 give "2026-12-10"). */
export function dayOfNextMonth(month: string, day: number) {
  const [year = 0, number = 1] = month.split("-").map(Number);
  return dayKey(new Date(year, number, day));
}
