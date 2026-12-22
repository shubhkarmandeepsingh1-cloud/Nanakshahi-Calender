import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { CalendarConfigData, EventsDataset } from '../types/calendar';
import {
  getGregorianMonthCells,
  getNanakshahiMonthCells,
  gregorianToNanakshahi,
  matchesEventSearch,
  nanakshahiToGregorian,
  resolveEventsForVersion,
  toGurmukhiNumerals,
} from './nanakshahi';

const configPath = path.resolve(__dirname, '../../public/data/calendar-config.json');
const eventsPath = path.resolve(__dirname, '../../public/data/events.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8')) as CalendarConfigData;
const eventsDataset = JSON.parse(fs.readFileSync(eventsPath, 'utf8')) as EventsDataset;

describe('Nanakshahi calendar data integrity and conversions', () => {
  it('converts numbers cleanly to Gurmukhi numerals', () => {
    expect(toGurmukhiNumerals(1)).toBe('੧');
    expect(toGurmukhiNumerals(13)).toBe('੧੩');
    expect(toGurmukhiNumerals(559)).toBe('੫੫੯');
    expect(toGurmukhiNumerals('2027')).toBe('੨੦੨੭');
  });

  it('has contiguous non-overlapping months for SGPC & Mool across 558 and 559', () => {
    for (const ver of ['sgpc', 'mool_2003'] as const) {
      for (const yr of ['558', '559'] as const) {
        const yDef = config.versions[ver].years[yr];
        expect(yDef.months).toHaveLength(12);
        const total = yDef.months.reduce((acc, m) => acc + m.days, 0);
        expect(total).toBe(yDef.totalDays);

        for (let i = 0; i < yDef.months.length; i++) {
          const span = yDef.months[i];
          const res = nanakshahiToGregorian(yDef.samvat, span.month, span.days, ver, config);
          expect(res.valid).toBe(true);
          expect(res.gregorianDate).toBe(span.endGregorian);
        }
      }
    }
  });

  it('handles SGPC vs Mool boundary on 14 March 2027 and 2028 leap year Phagun', () => {
    // 14 March 2027: 30 Phagun 558 in SGPC vs 1 Chet 559 in Mool 2003
    const sgpcMar14 = gregorianToNanakshahi('2027-03-14', 'sgpc', config);
    const moolMar14 = gregorianToNanakshahi('2027-03-14', 'mool_2003', config);
    expect(sgpcMar14).toMatchObject({ samvat: 558, month: 12, day: 30 });
    expect(moolMar14).toMatchObject({ samvat: 559, month: 1, day: 1 });

    // 15 March 2027: 1 Chet 559 in SGPC vs 2 Chet 559 in Mool 2003
    const sgpcMar15 = gregorianToNanakshahi('2027-03-15', 'sgpc', config);
    const moolMar15 = gregorianToNanakshahi('2027-03-15', 'mool_2003', config);
    expect(sgpcMar15).toMatchObject({ samvat: 559, month: 1, day: 1 });
    expect(moolMar15).toMatchObject({ samvat: 559, month: 1, day: 2 });

    // Leap day Feb 29, 2028 inside Phagun 559
    const moolLeap = gregorianToNanakshahi('2028-02-29', 'mool_2003', config);
    const sgpcLeap = gregorianToNanakshahi('2028-02-29', 'sgpc', config);
    expect(moolLeap).toMatchObject({ samvat: 559, month: 12, day: 18 });
    expect(sgpcLeap).toMatchObject({ samvat: 559, month: 12, day: 17 });
    expect(nanakshahiToGregorian(559, 12, 31, 'mool_2003', config).gregorianDate).toBe('2028-03-13');
    expect(nanakshahiToGregorian(559, 12, 31, 'sgpc', config).valid).toBe(false);
  });

  it('builds consistent Nanakshahi and Gregorian month grids', () => {
    const poh558 = getNanakshahiMonthCells(558, 10, 'sgpc', config);
    expect(poh558.cells).toHaveLength(29);
    expect(poh558.cells[0].gregorianDate).toBe('2026-12-16');
    expect(poh558.cells[28].gregorianDate).toBe('2027-01-13');

    const feb2028 = getGregorianMonthCells(2028, 2, 'mool_2003', config);
    expect(feb2028.daysInMonth).toBe(29);
    expect(feb2028.cells[11].nanakshahi?.day).toBe(1);
    expect(feb2028.cells[11].nanakshahi?.month).toBe(12);
  });

  it('resolves all versioned & shared events cleanly and supports Gurmukhi search', () => {
    const sgpcEvents = resolveEventsForVersion(eventsDataset, 'sgpc', config);
    const moolEvents = resolveEventsForVersion(eventsDataset, 'mool_2003', config);
    expect(sgpcEvents.length).toBeGreaterThan(80);
    expect(moolEvents.length).toBeGreaterThan(90);

    // SGPC 559 events must be flagged unverified pending official Jantri
    const sgpc559NewYear = sgpcEvents.find((e) => e.id === 'sgpc-559-newyear');
    expect(sgpc559NewYear?.verified).toBe(false);
    expect(sgpc559NewYear?.verificationStatus).toBe('pending_official_sgpc');

    // Search works by Gurmukhi numerals & person names
    const poh8Matches = sgpcEvents.filter((e) => matchesEventSearch(e, '੮ ਪੋਹ', config));
    expect(poh8Matches.some((e) => e.personTags?.includes('Vadde Sahibzade'))).toBe(true);

    const bhaiManiMatches = moolEvents.filter((e) => matchesEventSearch(e, 'Mani Singh', config));
    expect(bhaiManiMatches.length).toBe(2); // 558 and 559
  });
});
