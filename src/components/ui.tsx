import { ReactNode } from 'react';

export function Badge({
  tone,
  children,
  className = '',
}: {
  tone: 'green' | 'amber' | 'red' | 'gold' | 'espresso' | 'neutral';
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    green: 'bg-[#477A65]/12 text-[#335C4B] border-[#477A65]/30',
    amber: 'bg-amber-50 text-amber-900 border-amber-300',
    red: 'bg-red-50 text-red-800 border-red-200',
    gold: 'bg-blush/55 text-aubergine border-champagne/60',
    espresso: 'bg-aubergine text-white border-aubergine',
    neutral: 'bg-ivory-100 text-body-grey border-soft-border',
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-dusty-rose">{eyebrow}</p>
      )}
      <h2 className="font-display text-3xl font-semibold tracking-tight text-aubergine md:text-4xl">{title}</h2>
      {children && <p className="mt-3 max-w-2xl leading-relaxed text-body-grey">{children}</p>}
    </div>
  );
}

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-body-grey ${className}`}>
      These tools provide skincare guidance only. They do not diagnose, treat or prescribe medication.
      If a concern is serious or unclear, consult a pharmacist or dermatologist.
    </p>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex items-start gap-3 text-left"
    >
      <span
        className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-plum' : 'bg-champagne/45'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span className="text-sm text-body-grey group-hover:text-aubergine">{label}</span>
    </button>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-aubergine">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-body-grey">{hint}</span>}
    </label>
  );
}

export const inputClass =
  'w-full rounded-xl border border-soft-border bg-white px-4 py-2.5 text-sm text-aubergine placeholder:text-body-grey/55 outline-none transition focus:border-champagne focus:ring-2 focus:ring-blush/60';

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
        active
          ? 'border-plum bg-plum text-white shadow-sm'
          : 'border-soft-border bg-white text-body-grey hover:border-champagne hover:text-aubergine'
      }`}
    >
      {children}
    </button>
  );
}
