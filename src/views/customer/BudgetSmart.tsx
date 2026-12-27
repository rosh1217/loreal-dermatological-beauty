import { useEffect, useMemo, useState } from 'react';
import { Wallet, CheckCircle2, AlertTriangle, ScanFace } from 'lucide-react';
import { useProducts } from '@/lib/useProducts';
import { useSkinScan } from '@/lib/SkinScanContext';
import { Product } from '@/lib/types';
import { Badge, Disclaimer } from '@/components/ui';

type Tier = 'essential' | 'balanced' | 'complete';

const TIERS: { value: Tier; label: string; blurb: string }[] = [
  { value: 'essential', label: 'Essential', blurb: 'Simple, affordable, effective' },
  { value: 'balanced', label: 'Balanced', blurb: 'Adds targeted serums' },
  { value: 'complete', label: 'Complete', blurb: 'Full prestige routine' },
];

const STEP_ORDER = ['cleanse', 'treat', 'moisturise', 'protect'];

function hasSensitivityConflict(product: Product, sensitivities: string[]): string[] {
  if (!sensitivities.length) return [];
  const haystack = `${product.name} ${product.description} ${product.actives.join(' ')}`.toLowerCase();
  return sensitivities.filter((s) => {
    const key = s.toLowerCase();
    if (key === 'retinoids') return /retinol|retinoid|retinal/.test(haystack);
    if (key === 'salicylic acid') return /salicylic|bha/.test(haystack);
    if (key === 'fragrance') return /fragrance|parfum/.test(haystack) && !/fragrance-free/.test(haystack);
    if (key === 'alcohol denat') return /alcohol denat/.test(haystack);
    if (key === 'essential oils') return /essential oil/.test(haystack);
    if (key === 'sulfates') return /sulfate|sls/.test(haystack);
    return haystack.includes(key);
  });
}

function pickForTier(products: Product[], tier: Tier, sensitivities: string[] = [], concerns: string[] = []): Product[] {
  const concernText = concerns.join(' ').toLowerCase();
  return STEP_ORDER.map((step) => {
    const inStep = products.filter((p) => p.step === step);
    const rank = { essential: 0, balanced: 1, complete: 2 } as const;
    const eligible = inStep.filter((p) => rank[p.tier] <= rank[tier]);
    const pool = eligible.length ? eligible : inStep;
    const safePool = pool.filter((p) => hasSensitivityConflict(p, sensitivities).length === 0);
    const candidates = safePool.length ? safePool : pool;

    return [...candidates].sort((a, b) => {
      const aMatch =
        concernText &&
        /acne|blemish/.test(concernText) &&
        /salicylic|zinc|effaclar|blemish|lha/.test(`${a.name} ${a.description} ${a.actives.join(' ')}`.toLowerCase())
          ? -1
          : 0;
      const bMatch =
        concernText &&
        /acne|blemish/.test(concernText) &&
        /salicylic|zinc|effaclar|blemish|lha/.test(`${b.name} ${b.description} ${b.actives.join(' ')}`.toLowerCase())
          ? -1
          : 0;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.price_eur - b.price_eur;
    })[0];
  }).filter(Boolean);
}

export default function BudgetSmart({
  onOpenScan,
  onTalkToPro,
}: {
  onOpenScan?: () => void;
  onTalkToPro?: () => void;
}) {
  const { products, loading, error } = useProducts();
  const { scan } = useSkinScan();
  const hasScan = Boolean(scan.completedAt);

  const [tier, setTier] = useState<Tier>(hasScan ? scan.recommendedTier : 'essential');
  const [budget, setBudget] = useState<number>(hasScan ? scan.budget : 60);

  useEffect(() => {
    if (scan.completedAt) {
      setBudget(scan.budget);
      setTier(scan.recommendedTier);
    }
  }, [scan.completedAt, scan.budget, scan.recommendedTier]);

  const routine = useMemo(
    () => pickForTier(products, tier, scan.sensitivities, scan.concerns),
    [products, tier, scan.sensitivities, scan.concerns],
  );
  const monthly = routine.reduce((sum, p) => sum + Number(p.price_eur), 0);

  return (
    <div className="animate-fadeIn">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-radiant/15 text-amber-radiant">
          <Wallet className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-2xl font-semibold">Budget-Smart Routine</h3>
          <p className="text-sm text-espresso-400">
            Choose a level of completeness — we build from an approved sample catalogue, swapping prestige for
            pharmacy-value equivalents where it makes sense.
          </p>
        </div>
      </div>

      {hasScan ? (
        <div className="glass-card mb-5 border-amber-radiant/50 bg-amber-50/60 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-radiant">
                <ScanFace className="h-4 w-4" /> Personalised from your Skin Scan (guidance only)
              </p>
              <p className="mt-2 text-sm text-espresso-700">
                <strong>Skin type:</strong> <span className="capitalize">{scan.skinType || 'Not set'}</span> ·{' '}
                <strong>Concerns:</strong> {scan.concerns.join(', ') || 'None'} ·{' '}
                <strong>Irritation:</strong> <span className="capitalize">{scan.irritation}</span>
              </p>
              <p className="mt-1 text-sm text-espresso-700">
                <strong>Sensitivities avoided:</strong> {scan.sensitivities.join(', ') || 'None reported'} ·{' '}
                <strong>Current products:</strong> {scan.currentProducts || 'None listed'} ·{' '}
                <strong>Budget:</strong> €{scan.budget}/mo
              </p>
              {scan.shouldSeekPro && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" /> Because you reported {scan.irritation} irritation or
                  multiple sensitivities, consider talking to a pharmacist or doctor below.
                </p>
              )}
            </div>
            {onOpenScan && (
              <button
                type="button"
                onClick={onOpenScan}
                className="shrink-0 rounded-full border border-espresso-900 bg-white px-4 py-2 text-xs font-bold text-espresso-900 transition hover:bg-espresso-900 hover:text-white"
              >
                Edit Skin Scan
              </button>
            )}
          </div>
        </div>
      ) : (
        onOpenScan && (
          <div className="glass-card mb-5 flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm text-espresso-700">
              Want this routine matched to your skin type, concerns, sensitivities, and irritation level?
            </p>
            <button
              type="button"
              onClick={onOpenScan}
              className="inline-flex items-center gap-2 rounded-full bg-espresso-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-espresso-700"
            >
              <ScanFace className="h-4 w-4 text-gold-light" /> Start Skin Scan
            </button>
          </div>
        )
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {TIERS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTier(t.value)}
            className={`glass-card p-5 text-left transition-all duration-300 ${
              tier === t.value ? 'ring-2 ring-amber-radiant shadow-cardHover -translate-y-0.5' : 'hover:shadow-cardHover'
            }`}
          >
            <p className="font-display text-xl font-semibold">{t.label}</p>
            <p className="mt-1 text-sm text-espresso-400">{t.blurb}</p>
          </button>
        ))}
      </div>

      <div className="glass-card mt-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-semibold">Optional monthly budget: €{budget}</label>
          <Badge tone={monthly <= budget ? 'green' : 'amber'}>
            {monthly <= budget ? 'Within budget' : 'Above budget — consider Essential'}
          </Badge>
        </div>
        <input
          type="range" min={20} max={300} step={5} value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="mt-3 w-full accent-[#E67E22]"
        />
      </div>

      {loading && <p className="mt-6 text-sm text-espresso-400">Loading catalogue…</p>}
      {error && (
        <p className="mt-6 flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-300 p-4 text-sm">
          <AlertTriangle className="h-4 w-4 text-amber-700" /> {error}
        </p>
      )}

      {!loading && !error && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="glass-card p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-lg font-semibold text-aubergine">Your {TIERS.find((t) => t.value === tier)?.label} routine</h4>
              <span className="rounded-full bg-lilac px-3 py-1 text-xs font-bold text-plum">AM &amp; PM split</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {([
                { label: 'Morning (AM)', items: routine.filter((p) => p.step !== 'treat' || !/retinol/i.test(p.name)) },
                { label: 'Evening (PM)', items: routine.filter((p) => p.step !== 'protect') },
              ] as const).map((slot) => (
                <div key={slot.label} className="rounded-2xl border border-soft-border bg-mist/70 p-3.5 transition-all duration-200">
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-plum">{slot.label}</p>
                  <div className="space-y-2">
                    {slot.items.map((p) => {
                      const flagged = hasSensitivityConflict(p, scan.sensitivities);
                      return (
                        <div key={`${slot.label}-${p.id}`} className="rounded-xl border border-soft-border bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-aubergine">{p.name}</p>
                              <p className="text-[11px] text-body-grey">{p.brand} · {p.step}</p>
                            </div>
                            <p className="shrink-0 font-mono text-xs font-bold text-plum">€{Number(p.price_eur).toFixed(2)}</p>
                          </div>
                          {flagged.length > 0 && (
                            <p className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-red-700">
                              <AlertTriangle className="h-3 w-3" /> Check: {flagged.join(', ')}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-aubergine px-5 py-4 text-white transition-all duration-200">
              <p className="text-sm font-semibold">Monthly total</p>
              <p className="font-display text-2xl font-semibold text-lilac">€{monthly.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-6">
              <h4 className="font-display text-lg font-semibold">How we choose</h4>
              <ul className="mt-3 space-y-2.5 text-sm text-espresso-700">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Every product comes from the approved sample catalogue — nothing is invented on the spot.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> The core four steps always stay: cleanse, treat, moisturise, protect.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> When you complete the Skin Scan, we avoid listed sensitivities and match your monthly budget.</li>
              </ul>
            </div>
            <div className="glass-card border-amber-300 p-6">
              <p className="flex items-start gap-2 text-sm font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" /> When a routine is not the answer
              </p>
              <p className="mt-2 text-sm text-espresso-700">
                If your analysis flags a serious or unclear concern, we stop here and direct you to a pharmacist or
                dermatologist instead of showing a routine.
              </p>
              <button
                type="button"
                onClick={onTalkToPro}
                className="mt-3 rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-espresso-700"
              >
                Talk to a professional instead
              </button>
            </div>
          </div>
        </div>
      )}
      <Disclaimer className="mt-6" />
    </div>
  );
}
