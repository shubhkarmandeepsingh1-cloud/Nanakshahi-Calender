# Nanakshahi Calendar (ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ) — Data Structure & Main Screens

## 1. Separate Editable JSON Data Architecture

All calendar definitions and event datasets live as standalone, human-editable JSON files in `public/data/` (served statically and precached by the Service Worker for full offline use, and imported/validated by build tests):

### A. `public/data/calendar-config.json` (Year & Version Month Boundaries)

Organised by **calendar version** (`sgpc` | `mool_2003`) and **Nanakshahi Samvat year** (`"558"`, `"559"`):

```json
{
  "schemaVersion": "1.0.0",
  "months": [
    { "index": 1, "id": "chet", "pa": "ਚੇਤ", "en": "Chet", "paSeason": "ਬਸੰਤ (Spring)" }
  ],
  "versions": {
    "sgpc": {
      "id": "sgpc",
      "name": { "pa": "ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ (SGPC) ਕੈਲੰਡਰ", "en": "SGPC Nanakshahi Calendar (Current)" },
      "shortLabel": { "pa": "SGPC (ਮੌਜੂਦਾ)", "en": "SGPC" },
      "description": {
        "pa": "ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ ਪ੍ਰਬੰਧਕ ਕਮੇਟੀ ਵੱਲੋਂ ਜਾਰੀ ਮੌਜੂਦਾ ਪ੍ਰਚਲਿਤ ਕੈਲੰਡਰ (ਸੰਕਰਾਂਤੀ ਤੇ ਤਿਥੀਆਂ ਆਧਾਰਿਤ ਸੋਧਾਂ ਸਮੇਤ)।",
        "en": "Amended calendar currently published by SGPC, aligning Sangrands with astronomical Sankranti and select Gurpurabs with Bikrami lunar tithis."
      },
      "years": {
        "558": {
          "samvat": 558,
          "gregorianSpan": "2026-2027",
          "verified": true,
          "verificationNote": {
            "pa": "SGPC ਅਧਿਕਾਰਤ ਕੈਲੰਡਰ ਸੰਮਤ 558 ਤੋਂ ਤਸਦੀਕਸ਼ੁਦਾ।",
            "en": "Verified against official SGPC Samvat 558 (2026-27) calendar PDF."
          },
          "source": {
            "name": "SGPC Official Nanakshahi Calendar 558",
            "url": "https://sgpc.net/nanakshahi-calendar-3/"
          },
          "months": [
            { "month": 1, "days": 31, "startGregorian": "2026-03-14", "endGregorian": "2026-04-13" }
          ]
        },
        "559": {
          "samvat": 559,
          "gregorianSpan": "2027-2028",
          "verified": false,
          "verificationNote": {
            "pa": "SGPC ਅਧਿਕਾਰਤ ਸੰਮਤ 559 ਜੰਤਰੀ ਪ੍ਰਕਾਸ਼ਿਤ ਹੋਣ ਤੱਕ ਪੈਂਡਿੰਗ; ਸੰਗਰਾਂਦਾਂ ਪੰਜਾਬੀ ਕੈਲੰਡਰ ਤੋਂ ਕਰਾਸ-ਚੈੱਕ ਕੀਤੀਆਂ ਗਈਆਂ ਹਨ।",
            "en": "Pending official SGPC Samvat 559 Jantri release; month Sangrands cross-checked via punjabicalendar.in."
          },
          "source": {
            "name": "PunjabiCalendar.in 2027 / 2028 Solar Transitions",
            "url": "https://www.punjabicalendar.in/"
          },
          "months": []
        }
      }
    },
    "mool_2003": {
      "id": "mool_2003",
      "name": { "pa": "ਮੂਲ ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ (2003)", "en": "Mool Nanakshahi Calendar (2003)" },
      "shortLabel": { "pa": "ਮੂਲ (2003)", "en": "Mool 2003" },
      "years": {
        "558": { "samvat": 558, "verified": true, "months": [] },
        "559": { "samvat": 559, "verified": true, "months": [] }
      }
    }
  }
}
```

### B. `public/data/events.json` (Organised by Year & Calendar Version)

Structured cleanly as `years -> [samvat: "558" | "559"] -> versions -> [sgpc | mool_2003 | shared]`, with strict verification metadata on every record:

```typescript
export type EventCategory =
  | 'gurpurab'
  | 'shaheedi'
  | 'historic'
  | 'national_holiday'
  | 'festival';

export interface CalendarEventRecord {
  id: string;
  category: EventCategory;
  subType?: 'prakash' | 'gurgaddi' | 'joti_jot' | 'sahibzade' | 'martyrdom' | 'sangrand' | 'puranmashi' | 'masya' | 'khalsa' | 'national' | 'festival';
  title: { pa: string; en: string };
  history: { pa: string; en: string };
  nanakshahiDate: {
    samvat: 558 | 559;
    month: number; // 1 (Chet) .. 12 (Phagun)
    day: number;   // 1 .. 32
    labelPa: string;
    labelEn: string;
  };
  gregorianDate: string; // ISO YYYY-MM-DD
  personTags?: string[]; // enables search by Guru/Shaheed name in English & Punjabi
  verified: boolean;     // true = confirmed in primary published source; false = unverified / pending / lunar-variable
  verificationStatus: 'verified' | 'pending_official_sgpc' | 'lunar_tentative' | 'tradition_variant';
  verificationNote?: { pa: string; en: string };
  source: {
    name: string;
    url: string;
  };
}
```

Root shape of `public/data/events.json`:

```json
{
  "schemaVersion": "1.0.0",
  "lastUpdated": "2026-12-22",
  "categories": {
    "gurpurab": { "pa": "ਗੁਰਪੁਰਬ", "en": "Gurpurabs", "color": "#D97706" },
    "shaheedi": { "pa": "ਸ਼ਹੀਦੀ ਦਿਹਾੜੇ", "en": "Shaheedi Days", "color": "#DC2626" },
    "historic": { "pa": "ਇਤਿਹਾਸਕ ਦਿਹਾੜੇ", "en": "Historic Occasions", "color": "#1D4ED8" },
    "national_holiday": { "pa": "ਰਾਸ਼ਟਰੀ ਛੁੱਟੀਆਂ", "en": "National Holidays", "color": "#0F766E" },
    "festival": { "pa": "ਪ੍ਰਮੁੱਖ ਤਿਉਹਾਰ", "en": "Major Festivals", "color": "#7C3AED" }
  },
  "years": {
    "558": {
      "gregorianSpan": "2026-2027",
      "versions": {
        "sgpc": [ ],
        "mool_2003": [ ],
        "shared": [ ]
      }
    },
    "559": {
      "gregorianSpan": "2027-2028",
      "versions": {
        "sgpc": [ ],
        "mool_2003": [ ],
        "shared": [ ]
      }
    }
  }
}
```

---

## 2. Main Mobile-First Screens & Navigation

A persistent sticky top header always shows the **App Title**, active **Calendar Version pill** (`SGPC` vs `ਮੂਲ 2003`), quick **Language toggle** (`ਪੰ` / `EN` / `ਦੋਵੇਂ`), and **Light/Dark theme toggle**. A thumb-friendly bottom navigation bar switches between **5 primary screens**:

1. **Today (`ਅੱਜ` / Today)**
   - Hero dual-date card showing today's Nanakshahi date in large Gurmukhi numerals (`੭ ਪੋਹ ੫੫੮`), weekday, season, and matching Gregorian date.
   - Any events occurring **Today** highlighted prominently with verification status.
   - **Upcoming Events** feed (next 7 / 30 days) with category chips and one-tap reminder bell toggles.
   - Clear **Data Verification Banner** summarizing whether the currently selected version/year uses verified official SGPC 558 / Mool 2003 schedules or cross-referenced 559 dates pending official SGPC 559 Jantri.

2. **Calendar (`ਕੈਲੰਡਰ` / Calendar)**
   - Segmented switch between **Nanakshahi Month View** (ਚੇਤ–ਫੱਗਣ, 558 & 559) and **Gregorian Month View** (Mar 2026 – Mar 2028).
   - Quick horizontal Nanakshahi month strip (`ਚੇਤ Chet` through `ਫੱਗਣ Phagun`).
   - Category color filter pills (`Gurpurabs`, `Shaheedi`, `Historic`, `National`, `Festivals`) + quick toggle to show/hide monthly Sangrand/Puranmashi/Masya dots.
   - **Every Day Cell** shows large Gurmukhi numerals + Gregorian day number (and/or Nanakshahi month indicator on Sangrand transitions) + color-coded event indicators + dotted ring badge for unverified/tentative dates.
   - Tapping any day opens a bottom sheet / drawer listing that day's events; tapping an event opens its **Event Detail Sheet** (Punjabi + English title & concise sourced history, Nanakshahi + Gregorian date, category badge, verification badge + source link, and per-event reminder checkboxes: Day Before + On the Day).

3. **Search (`ਖੋਜੋ` / Search)**
   - Unified search input matching **event titles**, **historical figures / Gurus / Shaheeds** (in Gurmukhi or Latin script, e.g., `Arjan`, `Sahibzade`, `ਤੇਗ ਬਹਾਦਰ`), **Nanakshahi dates** (`8 Poh`, `੮ ਪੋਹ`, `Vaisakh`), or **Gregorian dates** (`2027-01-15`, `Jan 15`, `Nov`).
   - Multi-select category filters + verification status filter (`All` / `Verified Only` / `Needs Official Verification`).

4. **Converter (`ਤਬਦੀਲ` / Date Converter)**
   - **Two-Way Date Converter**:
     - Mode 1: **Gregorian → Nanakshahi** (date picker within Mar 14, 2026 – Mar 13, 2028).
     - Mode 2: **Nanakshahi → Gregorian** (Samvat 558/559 + 12-month selector + valid day count for that month).
   - Side-by-side **SGPC vs Mool 2003 comparison card** showing immediately if the two calendar versions place that date on different days (e.g., `14 March 2027` = `30 Phagun 558` in SGPC vs `1 Chet 559` in Mool 2003).
   - Lists any events falling on the converted date.

5. **Settings (`ਸੈਟਿੰਗਜ਼` / Settings)**
   - **Calendar Version**: SGPC Current (default) vs Mool Nanakshahi Calendar (2003) with factual side-by-side explanation.
   - **Display Language**: Punjabi (ਗੁਰਮੁਖੀ), English, or Both (ਦੋਵੇਂ).
   - **Font Size**: Standard, Large, Extra-Large (scales Noto Sans Gurmukhi cleanly without clipping grids).
   - **Theme**: Light / Dark / System.
   - **Reminders**: Global opt-in toggles for **Day Before** and **On the Day**, Notification permission request button, test reminder trigger, and Offline PWA / Storage status + JSON dataset provenance modal.
