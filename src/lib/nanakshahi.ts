import type {
  CalendarConfigData,
  CalendarEvent,
  CalendarVersionId,
  EventsDataset,
  NanakshahiMonthMeta,
  RawEventRecord,
  ResolvedNanakshahiDate,
  SamvatYear,
} from '../types/calendar';

const GURMUKHI_DIGITS = ['੦', '੧', '੨', '੩', '੪', '੫', '੬', '੭', '੮', '੯'] as const;

export const WEEKDAYS = [
  { index: 0, pa: 'ਐਤਵਾਰ', paShort: 'ਐਤ', en: 'Sunday', enShort: 'Sun' },
  { index: 1, pa: 'ਸੋਮਵਾਰ', paShort: 'ਸੋਮ', en: 'Monday', enShort: 'Mon' },
  { index: 2, pa: 'ਮੰਗਲਵਾਰ', paShort: 'ਮੰਗਲ', en: 'Tuesday', enShort: 'Tue' },
  { index: 3, pa: 'ਬੁੱਧਵਾਰ', paShort: 'ਬੁੱਧ', en: 'Wednesday', enShort: 'Wed' },
  { index: 4, pa: 'ਵੀਰਵਾਰ', paShort: 'ਵੀਰ', en: 'Thursday', enShort: 'Thu' },
  { index: 5, pa: 'ਸ਼ੁੱਕਰਵਾਰ', paShort: 'ਸ਼ੁੱਕਰ', en: 'Friday', enShort: 'Fri' },
  { index: 6, pa: 'ਸ਼ਨੀਵਾਰ', paShort: 'ਸ਼ਨੀ', en: 'Saturday', enShort: 'Sat' },
] as const;

export const GREGORIAN_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const GREGORIAN_MONTHS_PA = [
  'ਜਨਵਰੀ',
  'ਫ਼ਰਵਰੀ',
  'ਮਾਰਚ',
  'ਅਪ੍ਰੈਲ',
  'ਮਈ',
  'ਜੂਨ',
  'ਜੁਲਾਈ',
  'ਅਗਸਤ',
  'ਸਤੰਬਰ',
  'ਅਕਤੂਬਰ',
  'ਨਵੰਬਰ',
  'ਦਸੰਬਰ',
] as const;

export function toGurmukhiNumerals(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => GURMUKHI_DIGITS[Number(digit)] ?? digit);
}

export function fromGurmukhiNumerals(input: string): string {
  return input.replace(/[੦-੯]/g, (ch) => {
    const idx = GURMUKHI_DIGITS.indexOf(ch as (typeof GURMUKHI_DIGITS)[number]);
    return idx >= 0 ? String(idx) : ch;
  });
}

export function parseIsoDateUtc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const dt = parseIsoDateUtc(iso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatIsoDateUtc(dt);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const msPerDay = 86_400_000;
  return Math.round((parseIsoDateUtc(toIso).getTime() - parseIsoDateUtc(fromIso).getTime()) / msPerDay);
}

export function getWeekdayIndex(iso: string): number {
  return parseIsoDateUtc(iso).getUTCDay();
}

export function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthMeta(month: number, config: CalendarConfigData): NanakshahiMonthMeta {
  const found = config.months.find((m) => m.index === month);
  if (!found) {
    throw new Error(`Invalid Nanakshahi month index: ${month}`);
  }
  return found;
}

export function gregorianToNanakshahi(
  isoDate: string,
  version: CalendarVersionId,
  config: CalendarConfigData
): ResolvedNanakshahiDate | null {
  const versionDef = config.versions[version];
  const years: Array<'558' | '559'> = ['558', '559'];

  for (const yrKey of years) {
    const yrDef = versionDef.years[yrKey];
    if (isoDate < yrDef.startGregorian || isoDate > yrDef.endGregorian) {
      continue;
    }
    for (const span of yrDef.months) {
      if (isoDate >= span.startGregorian && isoDate <= span.endGregorian) {
        const day = diffDaysIso(span.startGregorian, isoDate) + 1;
        return {
          samvat: yrDef.samvat,
          month: span.month,
          day,
          monthMeta: getMonthMeta(span.month, config),
          gregorianDate: isoDate,
          yearVerified: yrDef.verified,
        };
      }
    }
  }

  return null;
}

export function nanakshahiToGregorian(
  samvat: SamvatYear,
  month: number,
  day: number,
  version: CalendarVersionId,
  config: CalendarConfigData
): { gregorianDate: string | null; maxDays: number; valid: boolean; error?: string } {
  const yrKey = String(samvat) as '558' | '559';
  const yrDef = config.versions[version].years[yrKey];
  if (!yrDef) {
    return { gregorianDate: null, maxDays: 30, valid: false, error: `Samvat ${samvat} not configured.` };
  }
  const span = yrDef.months.find((m) => m.month === month);
  if (!span) {
    return { gregorianDate: null, maxDays: 30, valid: false, error: `Invalid month ${month}.` };
  }
  if (day < 1 || day > span.days) {
    return {
      gregorianDate: null,
      maxDays: span.days,
      valid: false,
      error: `${getMonthMeta(month, config).en} ${samvat} has ${span.days} days in this calendar version.`,
    };
  }
  return {
    gregorianDate: addDaysIso(span.startGregorian, day - 1),
    maxDays: span.days,
    valid: true,
  };
}

export interface CalendarGridCell {
  gregorianDate: string;
  gregorianYear: number;
  gregorianMonth: number; // 1..12
  gregorianDay: number;
  weekdayIndex: number; // 0..6
  nanakshahi: ResolvedNanakshahiDate | null;
}

export function getNanakshahiMonthCells(
  samvat: SamvatYear,
  month: number,
  version: CalendarVersionId,
  config: CalendarConfigData
): { cells: CalendarGridCell[]; startWeekday: number; meta: NanakshahiMonthMeta; startGregorian: string; endGregorian: string; yearVerified: boolean } {
  const yrKey = String(samvat) as '558' | '559';
  const yrDef = config.versions[version].years[yrKey];
  const span = yrDef.months.find((m) => m.month === month)!;
  const meta = getMonthMeta(month, config);

  const cells: CalendarGridCell[] = [];
  for (let d = 1; d <= span.days; d++) {
    const iso = addDaysIso(span.startGregorian, d - 1);
    const [gy, gm, gd] = iso.split('-').map(Number);
    cells.push({
      gregorianDate: iso,
      gregorianYear: gy,
      gregorianMonth: gm,
      gregorianDay: gd,
      weekdayIndex: getWeekdayIndex(iso),
      nanakshahi: {
        samvat,
        month,
        day: d,
        monthMeta: meta,
        gregorianDate: iso,
        yearVerified: yrDef.verified,
      },
    });
  }

  return {
    cells,
    startWeekday: getWeekdayIndex(span.startGregorian),
    meta,
    startGregorian: span.startGregorian,
    endGregorian: span.endGregorian,
    yearVerified: yrDef.verified,
  };
}

export function getGregorianMonthCells(
  year: number,
  month1Based: number, // 1..12
  version: CalendarVersionId,
  config: CalendarConfigData
): { cells: CalendarGridCell[]; startWeekday: number; daysInMonth: number } {
  const daysInMonth = new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
  const cells: CalendarGridCell[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month1Based).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({
      gregorianDate: iso,
      gregorianYear: year,
      gregorianMonth: month1Based,
      gregorianDay: d,
      weekdayIndex: getWeekdayIndex(iso),
      nanakshahi: gregorianToNanakshahi(iso, version, config),
    });
  }

  const firstIso = `${year}-${String(month1Based).padStart(2, '0')}-01`;
  return {
    cells,
    startWeekday: getWeekdayIndex(firstIso),
    daysInMonth,
  };
}

export function resolveEventsForVersion(
  dataset: EventsDataset,
  version: CalendarVersionId,
  config: CalendarConfigData
): CalendarEvent[] {
  const resolved: CalendarEvent[] = [];
  const yearKeys: Array<'558' | '559'> = ['558', '559'];

  const appendBatch = (items: RawEventRecord[], scope: 'sgpc' | 'mool_2003' | 'shared') => {
    for (const item of items) {
      const nDate = gregorianToNanakshahi(item.gregorianDate, version, config);
      resolved.push({
        ...item,
        scope,
        resolvedNanakshahi: nDate,
      });
    }
  };

  for (const yr of yearKeys) {
    const yrGroup = dataset.years[yr];
    if (!yrGroup) continue;
    appendBatch(yrGroup.versions[version] ?? [], version);
    appendBatch(yrGroup.versions.shared ?? [], 'shared');
  }

  resolved.sort((a, b) => {
    if (a.gregorianDate !== b.gregorianDate) {
      return a.gregorianDate.localeCompare(b.gregorianDate);
    }
    const order = { gurpurab: 0, shaheedi: 1, historic: 2, national_holiday: 3, festival: 4 };
    return order[a.category] - order[b.category];
  });

  return resolved;
}

export function formatGregorianReadable(iso: string, lang: 'en' | 'pa' = 'en'): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  if (lang === 'pa') {
    return `${toGurmukhiNumerals(d)} ${GREGORIAN_MONTHS_PA[m - 1]} ${toGurmukhiNumerals(y)}`;
  }
  return `${d} ${GREGORIAN_MONTHS_EN[m - 1]} ${y}`;
}

export function formatNanakshahiReadable(n: ResolvedNanakshahiDate, lang: 'en' | 'pa'): string {
  if (lang === 'pa') {
    return `${toGurmukhiNumerals(n.day)} ${n.monthMeta.pa} ${toGurmukhiNumerals(n.samvat)}`;
  }
  return `${n.day} ${n.monthMeta.en} ${n.samvat}`;
}

export function matchesEventSearch(
  event: CalendarEvent,
  rawQuery: string,
  config: CalendarConfigData
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const normalizedQ = fromGurmukhiNumerals(q);

  const n = event.resolvedNanakshahi;
  const nLabelEn = n ? `${n.day} ${n.monthMeta.en} ${n.samvat}`.toLowerCase() : '';
  const nLabelPa = n ? `${toGurmukhiNumerals(n.day)} ${n.monthMeta.pa} ${toGurmukhiNumerals(n.samvat)}` : '';
  const nLabelPaArabic = n ? `${n.day} ${n.monthMeta.pa} ${n.samvat}` : '';
  const gReadable = formatGregorianReadable(event.gregorianDate, 'en').toLowerCase();
  const gReadablePa = formatGregorianReadable(event.gregorianDate, 'pa');

  const haystack = [
    event.title.en,
    event.title.pa,
    event.history.en,
    event.history.pa,
    event.gregorianDate,
    gReadable,
    gReadablePa,
    nLabelEn,
    nLabelPa,
    nLabelPaArabic,
    ...(event.personTags ?? []),
    ...config.months
      .filter((m) => m.index === n?.month)
      .flatMap((m) => [m.en, m.pa]),
  ]
    .join(' | ')
    .toLowerCase();

  return haystack.includes(q) || fromGurmukhiNumerals(haystack).includes(normalizedQ);
}
