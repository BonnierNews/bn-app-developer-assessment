export type PublishedLabel =
  | { kind: 'today'; time: string }
  | { kind: 'yesterday'; time: string }
  | { kind: 'date'; text: string };

const LOCALE = 'sv-SE';

export function formatPublishedTime(publishedAt: string, now: Date, timeZone?: string): PublishedLabel {
  const published = new Date(publishedAt);
  const publishedDay = calendarDay(published, timeZone);
  const today = calendarDay(now, timeZone);
  const time = new Intl.DateTimeFormat(LOCALE, { timeZone, hour: '2-digit', minute: '2-digit' }).format(published);

  if (publishedDay === today) return { kind: 'today', time };
  if (publishedDay === previousDay(today)) return { kind: 'yesterday', time };

  const sameYear = publishedDay.slice(0, 4) === today.slice(0, 4);
  const date = new Intl.DateTimeFormat(LOCALE, {
    timeZone,
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(published);
  return { kind: 'date', text: `${date} ${time}` };
}

function calendarDay(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function previousDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date - 1)).toISOString().slice(0, 10);
}
