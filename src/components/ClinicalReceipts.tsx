import { ArrowUpRight, CheckCircle2, FlaskConical, Quote, ShieldCheck, Sparkles } from 'lucide-react';

const receipts = [
  { value: '56+', label: 'clinical studies', note: 'SkinBetter Science highlight from the supplied brief', tone: 'bg-lime' },
  { value: '350+', label: 'scientific publications', note: 'Dermatological Beauty publication milestone since 2010', tone: 'bg-white' },
  { value: '84/100', label: 'sample radar score', note: 'Illustrative scan result, not a clinical measurement', tone: 'bg-sky' },
  { value: '15%', label: 'bundle unlock', note: 'A playful commerce mechanic in this prototype', tone: 'bg-peach' },
];

export default function ClinicalReceipts() {
  return (
    <section id="clinical-receipts" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt"><FlaskConical className="h-4 w-4" /> Clinical receipts</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">Receipts, not empty promises.</h2></div>
        <p className="max-w-sm text-right text-xs font-semibold leading-relaxed text-ink/55">A mix of sourced division highlights and clearly marked prototype mechanics.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {receipts.map((receipt) => <div key={receipt.label} className={`min-h-40 rounded-2xl border-[1.5px] border-ink p-5 ${receipt.tone}`}><p className="mono-data text-4xl font-bold text-ink">{receipt.value}</p><p className="mt-2 text-sm font-bold text-ink">{receipt.label}</p><p className="mt-2 text-xs leading-relaxed text-ink/60">{receipt.note}</p></div>)}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border-[1.5px] border-ink bg-ink p-6 text-white md:p-8"><Quote className="h-7 w-7 text-lime" /><p className="mt-5 max-w-2xl font-display text-2xl font-bold leading-tight md:text-3xl">“AI organizes. A professional reviews. Your skin gets the context.”</p><p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Platform principle · not a clinical quote</p></div>
        <div className="rounded-2xl border-[1.5px] border-ink bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-cobalt" /><p className="font-display text-xl font-bold text-ink">The safety receipt</p></div><ul className="mt-5 space-y-3 text-sm font-semibold text-ink/70"><li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" /> No diagnosis from a selfie.</li><li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" /> No invented product recommendations.</li><li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" /> Professional review stays in the loop.</li></ul><a href="#routine-builder" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-cobalt">Build from the receipts <ArrowUpRight className="h-4 w-4" /></a></div>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-xs font-semibold text-ink/55"><Sparkles className="h-4 w-4 text-cobalt" /> Source-backed brand and division figures are presented with context; prototype numbers are labeled rather than presented as medical evidence.</div>
    </section>
  );
}
