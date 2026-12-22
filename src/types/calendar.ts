export type CalendarVersionId = 'sgpc' | 'mool_2003';

export type SamvatYear = 558 | 559;

export type LanguageMode = 'pa' | 'en' | 'both';

export type ThemeMode = 'light' | 'dark' | 'system';

export type FontScale = 'standard' | 'large' | 'xlarge';

export type EventCategory =
  | 'gurpurab'
  | 'shaheedi'
  | 'historic'
  | 'national_holiday'
  | 'festival';

export type VerificationStatus =
  | 'verified'
  | 'pending_official_sgpc'
  | 'lunar_tentative'
  | 'tradition_variant';

export interface BilingualText {
  pa: string;
  en: string;
}

export interface NanakshahiMonthMeta {
  index: number; // 1..12
  id: string;
  pa: string;
  en: string;
  paSeason: string;
  enSeason: string;
}

export interface MonthSpan {
  month: number; // 1..12
  days: number;
  startGregorian: string; // YYYY-MM-DD
  endGregorian: string;   // YYYY-MM-DD
}

export interface YearCalendarDef {
  samvat: SamvatYear;
  gregorianSpan: string;
  startGregorian: string;
  endGregorian: string;
  totalDays: number;
  verified: boolean;
  verificationNote: BilingualText;
  source: {
    name: string;
    url: string;
  };
  months: MonthSpan[];
}

export interface CalendarVersionDef {
  id: CalendarVersionId;
  name: BilingualText;
  shortLabel: BilingualText;
  description: BilingualText;
  years: Record<'558' | '559', YearCalendarDef>;
}

export interface CalendarConfigData {
  schemaVersion: string;
  months: NanakshahiMonthMeta[];
  versions: Record<CalendarVersionId, CalendarVersionDef>;
}

export interface CategoryMeta {
  pa: string;
  en: string;
  color: string;
  bgLight: string;
  bgDark: string;
}

export interface RawEventRecord {
  id: string;
  category: EventCategory;
  subType?: string;
  title: BilingualText;
  history: BilingualText;
  /** Optional explicit Nanakshahi date (recommended for sgpc & mool_2003 specific events; for shared civil events computed dynamically per active calendar version) */
  nanakshahiDate?: {
    samvat: SamvatYear;
    month: number;
    day: number;
  };
  gregorianDate: string; // YYYY-MM-DD
  personTags?: string[];
  verified: boolean;
  verificationStatus: VerificationStatus;
  verificationNote?: BilingualText;
  source: {
    name: string;
    url: string;
  };
}

export interface EventsDataset {
  schemaVersion: string;
  lastUpdated: string;
  categories: Record<EventCategory, CategoryMeta>;
  years: Record<
    '558' | '559',
    {
      gregorianSpan: string;
      versions: {
        sgpc: RawEventRecord[];
        mool_2003: RawEventRecord[];
        shared: RawEventRecord[];
      };
    }
  >;
}

export interface ResolvedNanakshahiDate {
  samvat: SamvatYear;
  month: number; // 1..12
  day: number;   // 1..32
  monthMeta: NanakshahiMonthMeta;
  gregorianDate: string;
  yearVerified: boolean;
}

export interface CalendarEvent extends RawEventRecord {
  resolvedNanakshahi: ResolvedNanakshahiDate | null;
  scope: 'sgpc' | 'mool_2003' | 'shared';
}

export interface ReminderSettings {
  dayBefore: boolean;
  onDay: boolean;
}

export interface AppSettings {
  version: CalendarVersionId;
  language: LanguageMode;
  theme: ThemeMode;
  fontScale: FontScale;
  globalReminders: ReminderSettings;
}
