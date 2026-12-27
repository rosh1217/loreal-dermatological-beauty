import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { LOCALES, useLocale } from '@/lib/i18n';

export default function LocaleSwitcher() {
  const { locale, setLocaleId } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-white px-3 py-2 text-xs font-bold text-ink transition hover:bg-lime"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Choose language and country"
      >
        <Globe2 className="h-4 w-4 text-cobalt" />
        <span className="font-mono uppercase">{locale.tag}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white shadow-[6px_6px_0_#18181B]" role="listbox" aria-label="Languages and countries">
          <p className="border-b border-ink/10 bg-playful-cream px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink/60">Language · Country · Currency</p>
          {LOCALES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === locale.id}
              onClick={() => { setLocaleId(item.id); setOpen(false); }}
              className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-bold transition hover:bg-lime ${item.id === locale.id ? 'bg-sky/50' : ''}`}
            >
              <span>
                {item.language}
                <span className="block text-[10px] font-semibold text-ink/55">{item.country}</span>
              </span>
              {item.id === locale.id && <Check className="h-4 w-4 shrink-0 text-cobalt" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
