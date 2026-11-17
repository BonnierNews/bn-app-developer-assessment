import { formatPublishedTime } from '../publishedTime';

const now = new Date('2026-11-17T09:30:00Z');
const tz = 'Europe/Stockholm';

describe('formatPublishedTime', () => {
  it('shows local time for articles published earlier today', () => {
    expect(formatPublishedTime('2026-11-17T07:15:00.000Z', now, tz)).toEqual({ kind: 'today', time: '08:15' });
  });

  it('treats just after local midnight as today even though the UTC date is yesterday', () => {
    expect(formatPublishedTime('2026-11-16T23:30:00.000Z', now, tz)).toEqual({ kind: 'today', time: '00:30' });
  });

  it('shows yesterday in local time', () => {
    expect(formatPublishedTime('2026-11-16T22:59:00.000Z', now, tz)).toEqual({ kind: 'yesterday', time: '23:59' });
  });

  it('recognises yesterday across a month boundary', () => {
    expect(formatPublishedTime('2026-11-30T12:00:00.000Z', new Date('2026-12-01T12:00:00Z'), tz)).toEqual({
      kind: 'yesterday',
      time: '13:00',
    });
  });

  it('shows day and month for older articles this year', () => {
    expect(formatPublishedTime('2026-11-03T13:05:00.000Z', now, tz)).toEqual({ kind: 'date', text: '3 november 14:05' });
  });

  it('includes the year for articles from a previous year', () => {
    expect(formatPublishedTime('2025-12-30T09:00:00.000Z', now, tz)).toEqual({
      kind: 'date',
      text: '30 december 2025 10:00',
    });
  });
});
