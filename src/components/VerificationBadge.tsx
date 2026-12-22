import { AlertTriangle, CheckCircle2, Info, Moon } from 'lucide-react';
import type { LanguageMode, VerificationStatus } from '../types/calendar';
import { UI_COPY } from '../lib/i18n';

interface VerificationBadgeProps {
  status: VerificationStatus;
  verified: boolean;
  language: LanguageMode;
  compact?: boolean;
}

export function VerificationBadge({
  status,
  verified,
  language,
  compact = false,
}: VerificationBadgeProps) {
  const copy = UI_COPY.verification[status];
  const label =
    language === 'pa' ? copy.pa : language === 'en' ? copy.en : `${copy.pa} • ${copy.en}`;

  if (verified && status === 'verified') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span className="font-gurmukhi leading-none">{compact ? (language === 'en' ? 'Verified' : 'ਤਸਦੀਕਸ਼ੁਦਾ') : label}</span>
      </span>
    );
  }

  if (status === 'lunar_tentative') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-medium bg-purple-50 text-purple-800 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <Moon className="w-3.5 h-3.5 shrink-0" />
        <span className="font-gurmukhi leading-none">{compact ? (language === 'en' ? 'Moon Sighting' : 'ਚੰਨ ਅਨੁਸਾਰ') : label}</span>
      </span>
    );
  }

  if (status === 'tradition_variant') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-medium bg-sky-50 text-sky-800 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span className="font-gurmukhi leading-none">{compact ? (language === 'en' ? 'Variant' : 'ਵੱਖਰੀ ਮਰਿਆਦਾ') : label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium bg-amber-50 text-amber-900 border border-amber-300 border-dashed dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700/80 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      <span className="font-gurmukhi leading-none">
        {compact ? (language === 'en' ? 'Unverified (559)' : 'ਅਪ੍ਰਮਾਣਿਤ 559') : label}
      </span>
    </span>
  );
}
