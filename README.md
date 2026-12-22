# Nanakshahi Calendar • ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ

A mobile-first, offline-ready bilingual Punjabi (Gurmukhi) & English web application covering **Nanakshahi Samvat 558 & 559 (2026–2028, centered on 2027)** with selectable **SGPC Current** and **Mool Nanakshahi (2003)** calendars.

## Features
- **Dual-Script Month Views**: Switch seamlessly between **Nanakshahi Month View** (`ਚੇਤ Chet` – `ਫੱਗਣ Phagun`) and **Gregorian Month View**, with Gurmukhi numerals (`੦–੯`) and Gregorian dates in every cell.
- **Two Selectable Versions**: Current **SGPC** calendar (default) and **Mool Nanakshahi (2003)** with an always-visible version badge.
- **5 Colour-Coded Event Categories**: Gurpurabs, Shaheedi Days, Historic Occasions (Sangrand, Puranmashi, Masya, Khalsa Sajna Diwas, Bandi Chhor Divas, Hola Mohalla), Indian National Holidays, and Major Festivals.
- **Bilingual Punjabi & English**: Switch UI and event histories between Punjabi (`ਪੰਜਾਬੀ`), English, or Both (`ਪੰ/EN`).
- **Today Screen, Search & Two-Way Converter**: Search by event, Guru/Shaheed name, Nanakshahi date (including Gurmukhi numerals like `੮ ਪੋਹ`), or Gregorian date; convert dates both ways with side-by-side SGPC vs Mool comparison.
- **Optional Reminders & Offline Support**: Day-before and on-the-day reminders + Service Worker PWA precaching of the app shell and standalone JSON data files.
- **Strict Data Provenance**: Every date is separated into editable JSON (`public/data/calendar-config.json` & `public/data/events.json`) organized by year and version, with explicit verification badges and source links. Unverified SGPC 559 dates (awaiting official `sgpc.net` Samvat 559 publication) and moon-dependent lunar dates are clearly marked.

## Architecture & Screens
See [docs/DESIGN.md](docs/DESIGN.md) for the JSON schema and 5 main screen layouts.

## Development
```bash
npm install
npm test
npm run build
```
