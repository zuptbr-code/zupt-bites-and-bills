// Etapa 56: the server's computer runs on world time (UTC), and the rules of src/lib read the
// day and the hour as the phone does, in Brasília. This makes Date read and build the day and
// the hour in Brasília (America/Sao_Paulo), keeping the same moment: the rules see the same
// day and hour that a phone in Brasília sees.
//
// Erro do horário (fonte da verdade 7.237): the function only imported this file, and
// `package.json` says `"sideEffects": false`, so `bun build` left it out of the file sent to the
// Supabase: the store hours were checked on world time, 3 hours ahead (a store open from 18:00
// to 23:30 refused orders from 20:30). Now the function calls `applyBrasiliaTime()`, which the
// build keeps.
const ZONE = "America/Sao_Paulo";
const Real = Date;
const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

/** Minutes Brasília is behind world time at this moment (180 for UTC-3). */
function offsetAt(ms: number) {
  const p = new Map(parts.formatToParts(new Real(ms)).map((x) => [x.type, Number(x.value)]));
  const at = (name: Intl.DateTimeFormatPartTypes) => p.get(name) ?? 0;
  const asUtc = Real.UTC(
    at("year"),
    at("month") - 1,
    at("day"),
    at("hour"),
    at("minute"),
    at("second"),
  );
  return Math.round((Math.floor(ms / 1000) * 1000 - asUtc) / 60_000);
}

/** The moment of a day and hour written in Brasília. */
function fromLocal(fields: number[]) {
  const [y = 1970, m = 0, d = 1, h = 0, mi = 0, s = 0, ms = 0] = fields;
  const guess = Real.UTC(y, m, d, h, mi, s, ms);
  const first = guess + offsetAt(guess) * 60_000;
  return guess + offsetAt(first) * 60_000;
}

let applied = false;

/** Makes Date read and build the day and the hour in Brasília. Calling it again changes nothing. */
export function applyBrasiliaTime(): void {
  if (applied) return;
  applied = true;

  class BrasiliaDate extends Real {
    constructor(...args: unknown[]) {
      if (args.length >= 2) super(fromLocal(args.map(Number)));
      else if (args.length === 1) super(args[0] as string | number | Date);
      else super();
    }
  }

  const proto = Real.prototype as unknown as Record<string, unknown>;
  const shifted = (date: Date) => new Real(date.getTime() - offsetAt(date.getTime()) * 60_000);
  for (const name of ["FullYear", "Month", "Date", "Day", "Hours", "Minutes", "Seconds"]) {
    const getUtc = proto[`getUTC${name}`] as (this: Date) => number;
    proto[`get${name}`] = function (this: Date) {
      return getUtc.call(shifted(this));
    };
    if (name === "Day") continue;
    const setUtc = proto[`setUTC${name}`] as (this: Date, ...v: number[]) => number;
    proto[`set${name}`] = function (this: Date, ...values: number[]) {
      const local = shifted(this);
      setUtc.apply(local, values);
      const l = local;
      return this.setTime(
        fromLocal([
          l.getUTCFullYear(),
          l.getUTCMonth(),
          l.getUTCDate(),
          l.getUTCHours(),
          l.getUTCMinutes(),
          l.getUTCSeconds(),
          l.getUTCMilliseconds(),
        ]),
      );
    };
  }
  proto["getTimezoneOffset"] = function (this: Date) {
    return offsetAt(this.getTime());
  };

  globalThis.Date = BrasiliaDate as unknown as DateConstructor;
}
