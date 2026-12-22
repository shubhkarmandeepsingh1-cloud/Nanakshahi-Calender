import type { BilingualText, LanguageMode } from '../types/calendar';

export function pickText(text: BilingualText, lang: LanguageMode): { primary: string; secondary?: string } {
  if (lang === 'pa') return { primary: text.pa };
  if (lang === 'en') return { primary: text.en };
  return { primary: text.pa, secondary: text.en };
}

export const UI_COPY = {
  appTitle: { pa: 'ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ', en: 'Nanakshahi Calendar' },
  tabs: {
    today: { pa: 'ਅੱਜ', en: 'Today' },
    calendar: { pa: 'ਕੈਲੰਡਰ', en: 'Calendar' },
    search: { pa: 'ਖੋਜੋ', en: 'Search' },
    converter: { pa: 'ਤਬਦੀਲ', en: 'Convert' },
    settings: { pa: 'ਸੈਟਿੰਗਜ਼', en: 'Settings' },
  },
  calendarView: {
    nanakshahiView: { pa: 'ਨਾਨਕਸ਼ਾਹੀ ਮਹੀਨਾ', en: 'Nanakshahi Month' },
    gregorianView: { pa: 'ਅੰਗਰੇਜ਼ੀ ਮਹੀਨਾ', en: 'Gregorian Month' },
    allCategories: { pa: 'ਸਾਰੇ', en: 'All' },
    showLunarMarkers: { pa: 'ਸੰਗਰਾਂਦ / ਪੂਰਨਮਾਸ਼ੀ / ਮੱਸਿਆ', en: 'Sangrand / Puranmashi / Masya' },
  },
  todayScreen: {
    todayLabel: { pa: 'ਅੱਜ ਦੀ ਤਾਰੀਖ਼', en: "Today's Date" },
    todaysEvents: { pa: 'ਅੱਜ ਦੇ ਦਿਹਾੜੇ', en: "Today's Occasions" },
    upcomingEvents: { pa: 'ਆਉਣ ਵਾਲੇ ਦਿਹਾੜੇ', en: 'Upcoming Events' },
    noEventsToday: { pa: 'ਅੱਜ ਕੋਈ ਵਿਸ਼ੇਸ਼ ਦਿਹਾੜਾ ਦਰਜ ਨਹੀਂ ਹੈ।', en: 'No major occasion recorded for today.' },
    outsideRange: {
      pa: 'ਮੌਜੂਦਾ ਡੇਟਾ ਸੰਮਤ 558–559 (ਮਾਰਚ 2026 – ਮਾਰਚ 2028) ਤੱਕ ਹੈ।',
      en: 'Current dataset covers Samvat 558–559 (Mar 2026 – Mar 2028).',
    },
  },
  verification: {
    verified: { pa: 'ਤਸਦੀਕਸ਼ੁਦਾ ਤਾਰੀਖ਼', en: 'Verified Date' },
    pending_official_sgpc: { pa: 'ਅਪ੍ਰਮਾਣਿਤ / SGPC 559 ਜੰਤਰੀ ਪੈਂਡਿੰਗ', en: 'Unverified — Pending Official SGPC 559' },
    lunar_tentative: { pa: 'ਅਪ੍ਰਮਾਣਿਤ (ਚੰਨ ਉੱਤੇ ਨਿਰਭਰ)', en: 'Unverified — Lunar / Moon Sighting' },
    tradition_variant: { pa: 'ਪਰੰਪਰਾ ਅਨੁਸਾਰ ਵੱਖਰੇਵਾਂ', en: 'Tradition / Calendar Variant' },
  },
};
