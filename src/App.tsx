import { Analytics } from '@vercel/analytics/react';
import { ArrowLeftRight, CalendarDays, Search, Settings, Sparkles, Sun, Moon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  CalendarConfigData,
  CalendarEvent,
  EventsDataset,
  ReminderSettings,
} from './types/calendar';
import { fetchDatasets } from './lib/dataLoader';
import { resolveEventsForVersion } from './lib/nanakshahi';
import { computeDueReminders, dispatchBrowserNotifications } from './lib/reminders';
import {
  loadEventReminders,
  loadSettings,
  saveEventReminders,
  saveSettings,
} from './lib/storage';
import { TodayView } from './components/TodayView';
import { CalendarView } from './components/CalendarView';
import { SearchView } from './components/SearchView';
import { ConverterView } from './components/ConverterView';
import { SettingsView } from './components/SettingsView';
import { EventDetailModal } from './components/EventDetailModal';

type TabId = 'today' | 'calendar' | 'search' | 'converter' | 'settings';

const FONT_SCALE_MAP: Record<AppSettings['fontScale'], string> = {
  standard: '0.96',
  large: '1.05',
  xlarge: '1.15',
};

export default function App() {
  const [config, setConfig] = useState<CalendarConfigData | null>(null);
  const [eventsDataset, setEventsDataset] = useState<EventsDataset | null>(null);
  const [isOfflineCached, setIsOfflineCached] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [perEventReminders, setPerEventReminders] = useState<Record<string, ReminderSettings>>(() =>
    loadEventReminders()
  );

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDatasets()
      .then(({ config: cfg, events: ev, fromCache }) => {
        if (cancelled) return;
        setConfig(cfg);
        setEventsDataset(ev);
        setIsOfflineCached(fromCache);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load calendar data.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme & font scale to document root
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-scale', FONT_SCALE_MAP[settings.fontScale]);

    const prefersDark =
      typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
  }, [settings.theme, settings.fontScale]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const resolvedEvents = useMemo(() => {
    if (!config || !eventsDataset) return [];
    return resolveEventsForVersion(eventsDataset, settings.version, config);
  }, [config, eventsDataset, settings.version]);

  const dueAlerts = useMemo(
    () => computeDueReminders(resolvedEvents, perEventReminders, settings),
    [resolvedEvents, perEventReminders, settings]
  );

  useEffect(() => {
    if (dueAlerts.length > 0) {
      dispatchBrowserNotifications(dueAlerts, settings.language);
    }
  }, [dueAlerts, settings.language]);

  const handleUpdateEventReminder = (eventId: string, next: ReminderSettings) => {
    setPerEventReminders((prev) => {
      const updated = { ...prev, [eventId]: next };
      saveEventReminders(updated);
      return updated;
    });
  };

  const handleQuickToggleReminder = (ev: CalendarEvent) => {
    const existing = perEventReminders[ev.id] ?? settings.globalReminders;
    const enabled = existing.dayBefore || existing.onDay;
    handleUpdateEventReminder(ev.id, {
      dayBefore: !enabled,
      onDay: !enabled,
    });
  };

  const cycleLanguage = () => {
    const next =
      settings.language === 'both' ? 'pa' : settings.language === 'pa' ? 'en' : 'both';
    updateSettings({ language: next });
  };

  const toggleDarkLight = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  };

  if (loadError) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 text-center bg-[#faf7f2] dark:bg-[#09141f]">
        <div className="max-w-md rounded-3xl bg-white dark:bg-[#112233] p-6 border border-red-300 space-y-2">
          <h1 className="text-lg font-bold text-red-700 dark:text-red-400">
            Could not load Nanakshahi JSON Data
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!config || !eventsDataset) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-6 gap-3 bg-[#faf7f2] dark:bg-[#09141f]">
        <div className="w-12 h-12 rounded-2xl bg-[#0f3d56] text-amber-300 flex items-center justify-center font-gurmukhi text-2xl font-extrabold animate-pulse">
          ੴ
        </div>
        <p className="font-gurmukhi text-sm font-semibold text-slate-700 dark:text-slate-200">
          ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...
        </p>
      </div>
    );
  }

  const activeVersionMeta = config.versions[settings.version];

  return (
    <div className="min-h-dvh flex flex-col bg-[#faf7f2] dark:bg-[#09141f] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Persistent Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0d1c2b]/90 backdrop-blur-md border-b border-[#e7dfd3] dark:border-[#1e364d]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#0f3d56] text-amber-300 flex items-center justify-center font-gurmukhi text-lg font-extrabold shrink-0 shadow-xs">
                ੴ
              </span>
              <div className="min-w-0">
                <h1 className="font-gurmukhi text-base sm:text-lg font-extrabold leading-tight truncate text-slate-900 dark:text-white">
                  {settings.language === 'pa'
                    ? 'ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ'
                    : settings.language === 'en'
                      ? 'Nanakshahi Calendar'
                      : 'ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ'}
                </h1>
                {settings.language === 'both' && (
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-none">
                    Nanakshahi Calendar
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Always visible Active Calendar Version Badge */}
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              title="Switch calendar version in Settings"
              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700 font-gurmukhi"
            >
              {activeVersionMeta.shortLabel[settings.language === 'en' ? 'en' : 'pa']}
            </button>

            <button
              type="button"
              onClick={cycleLanguage}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-gurmukhi"
              title="Toggle language (ਪੰਜਾਬੀ / English / Both)"
            >
              {settings.language === 'pa' ? 'ਪੰ' : settings.language === 'en' ? 'EN' : 'ਪੰ/EN'}
            </button>

            <button
              type="button"
              onClick={toggleDarkLight}
              aria-label="Toggle Light/Dark theme"
              className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-3.5 sm:px-4 pt-4 pb-24">
        {activeTab === 'today' && (
          <TodayView
            config={config}
            events={resolvedEvents}
            categories={eventsDataset.categories}
            settings={settings}
            perEventReminders={perEventReminders}
            dueAlerts={dueAlerts}
            onSelectEvent={setSelectedEvent}
            onQuickToggleReminder={handleQuickToggleReminder}
            onOpenCalendarToday={() => setActiveTab('calendar')}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            config={config}
            events={resolvedEvents}
            categories={eventsDataset.categories}
            settings={settings}
            perEventReminders={perEventReminders}
            onSelectEvent={setSelectedEvent}
            onQuickToggleReminder={handleQuickToggleReminder}
          />
        )}

        {activeTab === 'search' && (
          <SearchView
            config={config}
            events={resolvedEvents}
            categories={eventsDataset.categories}
            settings={settings}
            perEventReminders={perEventReminders}
            onSelectEvent={setSelectedEvent}
            onQuickToggleReminder={handleQuickToggleReminder}
          />
        )}

        {activeTab === 'converter' && (
          <ConverterView
            config={config}
            events={resolvedEvents}
            categories={eventsDataset.categories}
            settings={settings}
            perEventReminders={perEventReminders}
            onSelectEvent={setSelectedEvent}
            onQuickToggleReminder={handleQuickToggleReminder}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            config={config}
            settings={settings}
            totalEventsCount={resolvedEvents.length}
            isOfflineCached={isOfflineCached}
            onUpdateSettings={updateSettings}
          />
        )}
      </main>

      {/* Mobile-First Bottom Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0d1c2b]/95 backdrop-blur-md border-t border-[#e7dfd3] dark:border-[#1e364d] safe-bottom"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-5">
          {(
            [
              { id: 'today', pa: 'ਅੱਜ', en: 'Today', Icon: Sparkles },
              { id: 'calendar', pa: 'ਕੈਲੰਡਰ', en: 'Calendar', Icon: CalendarDays },
              { id: 'search', pa: 'ਖੋਜੋ', en: 'Search', Icon: Search },
              { id: 'converter', pa: 'ਤਬਦੀਲ', en: 'Convert', Icon: ArrowLeftRight },
              { id: 'settings', pa: 'ਸੈਟਿੰਗਜ਼', en: 'Settings', Icon: Settings },
            ] as Array<{ id: TabId; pa: string; en: string; Icon: typeof Sparkles }>
          ).map(({ id, pa, en, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center py-2 px-1 gap-0.5 transition ${
                  active
                    ? 'text-[#0f3d56] dark:text-amber-300 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110 transition-transform' : ''}`} />
                <span className="text-[11px] font-gurmukhi leading-tight">
                  {settings.language === 'en' ? en : pa}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        categories={eventsDataset.categories}
        language={settings.language}
        reminderPref={
          selectedEvent
            ? perEventReminders[selectedEvent.id] ?? settings.globalReminders
            : settings.globalReminders
        }
        onUpdateReminder={handleUpdateEventReminder}
        onClose={() => setSelectedEvent(null)}
      />
      <Analytics />
    </div>
  );
}
