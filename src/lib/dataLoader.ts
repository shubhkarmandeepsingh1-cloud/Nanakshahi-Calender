import type { CalendarConfigData, EventsDataset } from '../types/calendar';

const CACHE_CONFIG_KEY = 'nanakshahi_cached_config_v1';
const CACHE_EVENTS_KEY = 'nanakshahi_cached_events_v1';

export function readCachedDatasets(): {
  config: CalendarConfigData | null;
  events: EventsDataset | null;
} {
  try {
    const rawCfg = localStorage.getItem(CACHE_CONFIG_KEY);
    const rawEv = localStorage.getItem(CACHE_EVENTS_KEY);
    return {
      config: rawCfg ? (JSON.parse(rawCfg) as CalendarConfigData) : null,
      events: rawEv ? (JSON.parse(rawEv) as EventsDataset) : null,
    };
  } catch {
    return { config: null, events: null };
  }
}

export async function fetchDatasets(): Promise<{
  config: CalendarConfigData;
  events: EventsDataset;
  fromCache: boolean;
}> {
  try {
    const [cfgRes, evRes] = await Promise.all([
      fetch('/data/calendar-config.json'),
      fetch('/data/events.json'),
    ]);
    if (!cfgRes.ok || !evRes.ok) {
      throw new Error(`HTTP error loading calendar JSON (${cfgRes.status}/${evRes.status})`);
    }
    const [config, events] = (await Promise.all([cfgRes.json(), evRes.json()])) as [
      CalendarConfigData,
      EventsDataset,
    ];
    try {
      localStorage.setItem(CACHE_CONFIG_KEY, JSON.stringify(config));
      localStorage.setItem(CACHE_EVENTS_KEY, JSON.stringify(events));
    } catch {
      // ignore storage quota
    }
    return { config, events, fromCache: false };
  } catch (err) {
    const cached = readCachedDatasets();
    if (cached.config && cached.events) {
      return { config: cached.config, events: cached.events, fromCache: true };
    }
    throw err;
  }
}
