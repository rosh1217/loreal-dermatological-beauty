import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en, Dict } from '@/locales/en';
import { es } from '@/locales/es';
import { fr } from '@/locales/fr';
import { de } from '@/locales/de';
import { ja } from '@/locales/ja';
import { ko } from '@/locales/ko';

export type LocaleId = 'en' | 'en-US' | 'en-GB' | 'es' | 'fr' | 'de' | 'ja' | 'ko' | 'en-CA' | 'en-AU' | 'en-IN' | 'en-CH';

export type LocaleDef = {
  id: LocaleId;
  language: string;
  country: string;
  currency: string;
  rate: number;
  tag: string;
};

export const LOCALES: LocaleDef[] = [
  { id: 'en', language: 'English', country: 'Global (EUR)', currency: 'EUR', rate: 1, tag: 'en' },
  { id: 'en-US', language: 'English', country: 'United States (USD)', currency: 'USD', rate: 1.08, tag: 'en-US' },
  { id: 'en-GB', language: 'English', country: 'United Kingdom (GBP)', currency: 'GBP', rate: 0.85, tag: 'en-GB' },
  { id: 'es', language: 'Español', country: 'España (EUR)', currency: 'EUR', rate: 1, tag: 'es-ES' },
  { id: 'fr', language: 'Français', country: 'France (EUR)', currency: 'EUR', rate: 1, tag: 'fr-FR' },
  { id: 'de', language: 'Deutsch', country: 'Deutschland (EUR)', currency: 'EUR', rate: 1, tag: 'de-DE' },
  { id: 'ja', language: '日本語', country: '日本 (JPY)', currency: 'JPY', rate: 161, tag: 'ja-JP' },
  { id: 'ko', language: '한국어', country: '대한민국 (KRW)', currency: 'KRW', rate: 1490, tag: 'ko-KR' },
  { id: 'en-CA', language: 'English', country: 'Canada (CAD)', currency: 'CAD', rate: 1.47, tag: 'en-CA' },
  { id: 'en-AU', language: 'English', country: 'Australia (AUD)', currency: 'AUD', rate: 1.64, tag: 'en-AU' },
  { id: 'en-IN', language: 'English', country: 'India (INR)', currency: 'INR', rate: 90, tag: 'en-IN' },
  { id: 'en-CH', language: 'English', country: 'Switzerland (CHF)', currency: 'CHF', rate: 0.94, tag: 'de-CH' },
];

const DICTS: Record<LocaleId, Dict> = {
  en,
  'en-US': en,
  'en-GB': en,
  es: es as Dict,
  fr: fr as Dict,
  de: de as Dict,
  ja: ja as Dict,
  ko: ko as Dict,
  'en-CA': en,
  'en-AU': en,
  'en-IN': en,
  'en-CH': en,
};

type LocaleContextValue = {
  locale: LocaleDef;
  setLocaleId: (id: LocaleId) => void;
  t: (key: keyof Dict, vars?: Record<string, string | number>) => string;
  formatPrice: (eur: number) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const STORAGE_KEY = 'ldb-locale';

function detectLocale(): LocaleId {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && LOCALES.some((locale) => locale.id === stored)) return stored as LocaleId;
  } catch {
    // private mode may block storage; fall through to browser detection
  }
  const browser = window.navigator.language?.toLowerCase() ?? 'en';
  if (browser.startsWith('es')) return 'es';
  if (browser.startsWith('fr')) return 'fr';
  if (browser.startsWith('de')) return 'de';
  if (browser.startsWith('ja')) return 'ja';
  if (browser.startsWith('ko')) return 'ko';
  if (browser.startsWith('en-ca')) return 'en-CA';
  if (browser.startsWith('en-au')) return 'en-AU';
  if (browser.startsWith('en-in')) return 'en-IN';
  if (browser.startsWith('en-ch')) return 'en-CH';
  if (browser.startsWith('en-gb')) return 'en-GB';
  if (browser.startsWith('en-us')) return 'en-US';
  return 'en';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [localeId, setLocaleIdState] = useState<LocaleId>('en');

  useEffect(() => {
    setLocaleIdState(detectLocale());
  }, []);

  const setLocaleId = useCallback((id: LocaleId) => {
    setLocaleIdState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // switch still applies for this session
    }
  }, []);

  const locale = useMemo(() => LOCALES.find((item) => item.id === localeId) ?? LOCALES[0], [localeId]);

  useEffect(() => {
    document.documentElement.lang = locale.tag;
  }, [locale]);

  const t = useCallback(
    (key: keyof Dict, vars?: Record<string, string | number>) => {
      let template: string = DICTS[locale.id][key] ?? en[key];
      if (vars) {
        template = template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
      }
      return template;
    },
    [locale.id]
  );

  const formatPrice = useCallback(
    (eur: number) => {
      const value = eur * locale.rate;
      return new Intl.NumberFormat(locale.tag, {
        style: 'currency',
        currency: locale.currency,
        maximumFractionDigits: locale.currency === 'JPY' ? 0 : 2,
      }).format(value);
    },
    [locale]
  );

  const value = useMemo(() => ({ locale, setLocaleId, t, formatPrice }), [locale, setLocaleId, t, formatPrice]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used within LocaleProvider');
  return context;
}
