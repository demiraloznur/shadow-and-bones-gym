import { beforeAll, describe, expect, it } from 'vitest';
import { calendarOf, endDay, formatDay, quickDays, startDays } from '../src/ui/membershipDates.js';

// Testler her bilgisayarda Türkiye saatiyle çalışır; GitHub'ın sunucusu UTC kullanır.
beforeAll(() => {
  process.env.TZ = 'Europe/Istanbul';
  expect(new Date('2026-12-30T00:00:00Z').getHours()).toBe(3);
});

describe('startDays', () => {
  it('gece 00.30\'da bugün, yeni başlayan gündür', () => {
    const now = new Date('2026-12-29T21:30:00Z'); // Türkiye'de 30 Aralık 00.30, UTC'de hâlâ 29 Aralık
    expect(startDays(now)[0]).toBe('2026-12-30');
  });

  it('gece 23.30\'da bugün, henüz bitmeyen gündür', () => {
    expect(startDays(new Date('2026-12-30T20:30:00Z'))[0]).toBe('2026-12-30');
  });

  it('30 Aralık\'ta liste yeni yıla doğru geçer', () => {
    const days = startDays(new Date(2026, 11, 30, 12));
    expect(days.slice(0, 5)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-04']);
  });

  it('bugünle başlayan 30 günü kapsar, pazarları atlar', () => {
    const days = startDays(new Date(2026, 11, 30, 12)); // 30 günde 4 pazar var: 3, 10, 17, 24 Ocak
    expect(days).toHaveLength(26);
    expect(days.at(-1)).toBe('2027-01-28');
    expect(days).not.toContain('2027-01-24');
  });

  it('bugün pazarsa pazartesiden başlar', () => {
    expect(startDays(new Date(2027, 0, 3, 12))[0]).toBe('2027-01-04');
  });
});

describe('quickDays', () => {
  const quick = (...date) => quickDays(new Date(...date)).map(({ name, day }) => `${name} ${day}`);

  it('bugün, yarın ve gelecek pazartesidir', () => {
    expect(quick(2026, 11, 30, 12)).toEqual(['Bugün 2026-12-30', 'Yarın 2026-12-31', 'Pazartesi 2027-01-04']);
  });

  it('pazartesi günü bugünü değil, gelecek haftayı verir', () => {
    expect(quick(2026, 11, 28, 0, 30)).toEqual(['Bugün 2026-12-28', 'Yarın 2026-12-29', 'Pazartesi 2027-01-04']);
  });

  it('salon pazar kapalıdır: cumartesi yarını, pazar bugünü göstermez', () => {
    expect(quick(2027, 0, 2, 12)).toEqual(['Bugün 2027-01-02', 'Pazartesi 2027-01-04']);
    expect(quick(2027, 0, 3, 12)).toEqual(['Yarın 2027-01-04']);
  });
});

describe('calendarOf', () => {
  const calendar = calendarOf(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-04']);

  it('ilk günü kendi sütununa koymak için boş gün sayısını verir', () => {
    expect(calendar.emptyDays).toBe(2); // çarşamba
  });

  it('ayları başlıkta, ay geçişini ayın ilk gününde yazar', () => {
    expect(calendar.title).toBe('Aralık 2026 – Ocak 2027');
    expect(calendar.days.map(({ date, note }) => date + note)).toEqual(['30Ara', '31', '1Oca', '2', '4']);
  });
});

describe('endDay', () => {
  it.each([
    ['2027-01-15', 1, '2027-02-15'],
    ['2027-01-31', 1, '2027-02-28'],
    ['2028-01-31', 1, '2028-02-29'],
    ['2026-08-31', 6, '2027-02-28'],
    ['2026-12-30', 1, '2027-01-30'],
    ['2028-02-29', 12, '2029-02-28'],
    ['2026-12-23', 12, '2027-12-23'],
  ])('%s + %i ay = %s', (start, months, end) => {
    expect(endDay(start, months)).toBe(end);
  });
});

it('günü Türkçe yazar', () => {
  expect(formatDay('2027-01-04')).toBe('4 Ocak 2027 Pazartesi');
});
