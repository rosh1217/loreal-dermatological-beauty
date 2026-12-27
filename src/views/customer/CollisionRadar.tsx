import { useState, FormEvent } from 'react';
import {
  ScanLine, BookOpen, Radar as RadarIcon, Map as MapIcon, UserCheck, CalendarClock, RefreshCw,
  Plus, Trash2, CheckCircle2, AlertTriangle, XCircle, PackageSearch, Camera,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useProducts } from '@/lib/useProducts';
import { Collision, evaluateShelf, INGREDIENT_RULES } from '@/lib/ingredientRules';
import { inputClass, Badge, Disclaimer } from '@/components/ui';
import { Product } from '@/lib/types';

const STEPS = [
  'My Shelf',
  'Read Labels',
  'Radar Scan',
  'Collision Map',
  'Professional Review',
  'Fixed Schedule',
  'Re-scan Triggers',
] as const;

interface ShelfItem {
  id: string;
  name: string;
  actives: string[];
  source: 'manual' | 'catalogue' | 'scan';
}

const levelMeta = {
  green: { icon: CheckCircle2, label: 'Compatible', cls: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  amber: { icon: AlertTriangle, label: 'Adjust timing', cls: 'text-amber-700 bg-amber-50 border-amber-300' },
  red: { icon: XCircle, label: 'Avoid / pause', cls: 'text-red-700 bg-red-50 border-red-200' },
} as const;

export default function CollisionRadar() {
  const { user } = useAuth();
  const { products } = useProducts();
  const [step, setStep] = useState(0);
  const [shelf, setShelf] = useState<ShelfItem[]>([
    { id: 'demo-1', name: 'SkinCeuticals C E Ferulic', actives: ['Vitamin C', 'Vitamin E', 'Ferulic Acid'], source: 'manual' },
    { id: 'demo-2', name: 'SkinCeuticals Retinol 0.5', actives: ['Retinol'], source: 'manual' },
    { id: 'demo-3', name: 'CeraVe Moisturising Lotion', actives: ['Ceramides', 'HA'], source: 'manual' },
  ]);
  const [manualName, setManualName] = useState('');
  const [manualActives, setManualActives] = useState('');
  const [collisions, setCollisions] = useState<Collision[] | null>(null);
  const [scanDone, setScanDone] = useState(false);
  const [requestedReview, setRequestedReview] = useState(false);
  const [savedScan, setSavedScan] = useState<string | null>(null);

  const addManual = (e: FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    setShelf((s) => [
      ...s,
      { id: crypto.randomUUID(), name: manualName.trim(), actives: manualActives.split(',').map((x) => x.trim()).filter(Boolean), source: 'manual' },
    ]);
    setManualName('');
    setManualActives('');
    setScanDone(false);
  };

  const addFromCatalogue = (p: Product) => {
    if (shelf.some((s) => s.name === p.name)) return;
    setShelf((s) => [...s, { id: p.id, name: p.name, actives: p.actives, source: 'catalogue' }]);
    setScanDone(false);
  };

  const scan = async () => {
    const result = evaluateShelf(shelf.map((s) => ({ name: s.name, actives: s.actives })));
    setCollisions(result);
    setScanDone(true);
    setStep(3);
    if (user) {
      const summary = `${result.filter((r) => r.level === 'red').length} to avoid, ${result.filter((r) => r.level === 'amber').length} to adjust, ${result.filter((r) => r.level === 'green').length} fully compatible.`;
      const { error } = await supabase.from('scans').insert({
        customer_id: user.id,
        shelf: shelf.map((s) => ({ name: s.name, actives: s.actives })),
        collisions: result,
        summary,
      });
      if (!error) setSavedScan(summary);
    }
  };

  const reds = collisions?.filter((c) => c.level === 'red') ?? [];
  const ambers = collisions?.filter((c) => c.level === 'amber') ?? [];
  const greens = collisions?.filter((c) => c.level === 'green') ?? [];

  const schedule = (() => {
    const hasRetinol = shelf.some((s) => s.actives.map((a) => a.toLowerCase()).includes('retinol'));
    const hasVitC = shelf.some((s) => s.actives.map((a) => a.toLowerCase()).includes('vitamin c'));
    const hasAcids = shelf.some((s) => s.actives.some((a) => ['AHA', 'Salicylic Acid'].includes(a)));
    return {
      morning: [
        ...(hasVitC ? ['Vitamin C serum'] : []),
        'Moisturiser (ceramides)',
        'SPF 50 sunscreen',
      ],
      evening: [
        ...(hasRetinol ? (hasAcids ? ['Retinol — 2-3 evenings per week, paused on acid evenings'] : ['Retinol serum']) : []),
        ...(hasAcids ? (hasRetinol ? ['Exfoliating acid — alternate evenings'] : ['Exfoliating acid']) : []),
        'Moisturiser (ceramides)',
      ],
    };
  })();

  return (
    <div className="animate-fadeIn">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-radiant/15 text-amber-radiant">
          <RadarIcon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-2xl font-semibold">Ingredient Collision Radar</h3>
          <p className="text-sm text-espresso-400">
            Check how the products on your shelf combine — and get a clear schedule that avoids the clashes.
          </p>
        </div>
      </div>

      {/* workflow stepper */}
      <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              step === i
                ? 'border-amber-radiant bg-amber-radiant text-white shadow-glow'
                : 'border-taupe-300 bg-white/70 text-espresso-700 hover:border-amber-radiant/50'
            }`}
          >
            <span className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] ${step === i ? 'bg-white/25' : 'bg-taupe-200'}`}>
              {i + 1}
            </span>
            {s}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div className="glass-card p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><ScanLine className="h-5 w-5 text-amber-radiant" /> My Shelf</h4>
            <p className="text-sm text-espresso-400">{shelf.length} products</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shelf.map((item) => (
              <div key={item.id} className="group rounded-xl border border-taupe-300 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold">{item.name}</p>
                  <button onClick={() => { setShelf(shelf.filter((s) => s.id !== item.id)); setScanDone(false); }} className="text-espresso-400 opacity-0 transition group-hover:opacity-100 hover:text-red-600" aria-label={`Remove ${item.name}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-espresso-400">{item.actives.join(' · ') || 'No actives listed'}</p>
              </div>
            ))}
          </div>
          <form onSubmit={addManual} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input className={inputClass} placeholder="Product name" value={manualName} onChange={(e) => setManualName(e.target.value)} />
            <input className={inputClass} placeholder="Key actives, comma-separated (e.g. Retinol)" value={manualActives} onChange={(e) => setManualActives(e.target.value)} />
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-espresso-700">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
          <button onClick={() => setStep(1)} className="mt-4 inline-flex items-center gap-2 rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold transition hover:border-amber-radiant">
            <Camera className="h-4 w-4" /> Or pick from catalogue (simulated label scan) →
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="glass-card p-6 md:p-8">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><BookOpen className="h-5 w-5 text-amber-radiant" /> Read Labels — tap a product to add its ingredients</h4>
          <p className="mt-1 text-sm text-espresso-400">Sample catalogue. In the full product this step reads photos of real labels.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => {
              const added = shelf.some((s) => s.name === p.name);
              return (
                <button
                  key={p.id}
                  onClick={() => addFromCatalogue(p)}
                  disabled={added}
                  className={`rounded-xl border p-4 text-left transition ${
                    added ? 'border-emerald-200 bg-emerald-50/60' : 'border-taupe-300 bg-white/70 hover:border-amber-radiant'
                  }`}
                >
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="text-xs text-espresso-400">{p.brand} — {p.actives.join(' · ')}</p>
                  <p className="mt-2 text-xs font-bold text-amber-radiant">{added ? 'On your shelf' : '+ Add to shelf'}</p>
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={() => setStep(0)} className="rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold">← Back</button>
            <button onClick={() => setStep(2)} className="rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white">Next: Radar Scan →</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="glass-card p-6 md:p-8 text-center">
          <h4 className="font-display text-lg font-semibold">Radar Scan</h4>
          <p className="mx-auto mt-1 max-w-md text-sm text-espresso-400">
            We check every pair of products against {INGREDIENT_RULES.length} curated combination rules.
          </p>
          <button
            onClick={scan}
            className="relative mx-auto mt-8 flex h-40 w-40 items-center justify-center rounded-full border-2 border-amber-radiant/40 bg-gradient-to-br from-amber-radiant/10 to-gold/10 transition hover:scale-105"
          >
            <span className="absolute inset-3 rounded-full border border-gold/30 animate-pulseGlow" />
            <span className="absolute inset-0 rounded-full border-t-2 border-amber-radiant animate-scanline" />
            <RadarIcon className="h-10 w-10 text-amber-radiant" />
          </button>
          <p className="mt-4 text-sm text-espresso-400">Scanning {shelf.length} products · {Math.min(shelf.length * (shelf.length - 1) / 2, 999).toFixed(0)} combinations</p>
          <button onClick={() => setStep(0)} className="mt-4 rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold">← Back</button>
        </div>
      )}

      {step === 3 && collisions && (
        <div className="glass-card p-6 md:p-8">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><MapIcon className="h-5 w-5 text-amber-radiant" /> Collision Map</h4>
          <div className="mt-4 flex flex-wrap gap-3">
            <Badge tone="green">{greens.length} compatible</Badge>
            <Badge tone="amber">{ambers.length} adjust timing</Badge>
            <Badge tone="red">{reds.length} avoid / pause</Badge>
          </div>
          {collisions.length === 0 && (
            <p className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm">No collisions found in the rule set for this shelf. Your products look compatible.</p>
          )}
          <div className="mt-4 space-y-3">
            {collisions.map((c, i) => {
              const meta = levelMeta[c.level];
              const Icon = meta.icon;
              return (
                <div key={i} className={`rounded-xl border p-4 ${meta.cls}`}>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    <p className="text-sm font-bold">{c.title}</p>
                    <span className="ml-auto text-xs font-bold uppercase">{meta.label}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed">{c.advice}</p>
                  <p className="mt-1.5 text-xs text-espresso-400">Between: {c.productA} · {c.productB}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={() => setStep(2)} className="rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold">← Re-scan</button>
            <button onClick={() => setStep(4)} className="rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white">Next: Professional Review →</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="glass-card p-6 md:p-8">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><UserCheck className="h-5 w-5 text-amber-radiant" /> Professional Review</h4>
          <p className="mt-1 text-sm text-espresso-400">You can request a pharmacist or doctor to review this scan. They see only what you consented to share.</p>
          {requestedReview ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              Request sent. A pharmacist will review your collision map — typically within one working day. You'll find their note in your Pharmacist & Doctor Loop panel.
            </div>
          ) : (
            <button
              onClick={() => setRequestedReview(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-espresso-700"
            >
              <UserCheck className="h-4 w-4" /> Request pharmacist review
            </button>
          )}
          <div className="mt-5 flex gap-3">
            <button onClick={() => setStep(3)} className="rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold">← Back</button>
            <button onClick={() => setStep(5)} className="rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white">Next: Fixed Schedule →</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="glass-card p-6 md:p-8">
          <h4 className="font-display text-lg font-semibold">Fixed Schedule</h4>
          <p className="mt-1 text-sm text-espresso-400">Built from your shelf and collision map — swaps and pauses included.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-800">Morning</p>
              <ul className="mt-3 space-y-2">
                {schedule.morning.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-800">Evening</p>
              <ul className="mt-3 space-y-2">
                {schedule.evening.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{s}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={() => setStep(4)} className="rounded-full border border-taupe-300 px-5 py-2.5 text-sm font-semibold">← Back</button>
            <button onClick={() => setStep(6)} className="rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-white">Next: Re-scan Triggers →</button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="glass-card p-6 md:p-8">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><RefreshCw className="h-5 w-5 text-amber-radiant" /> Re-scan Triggers</h4>
          <p className="mt-1 text-sm text-espresso-400">The radar re-runs automatically when any of these happen:</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              ['New product added', 'Adding or removing anything from your shelf queues a fresh scan.'],
              ['Set date reached', 'A new scan every 30 days keeps the map current.'],
              ['Reaction reported', 'Report irritation and the radar re-checks your shelf immediately.'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl border border-taupe-300 bg-white/70 p-4">
                <p className="text-sm font-bold">{t}</p>
                <p className="mt-1 text-sm text-espresso-400">{d}</p>
              </div>
            ))}
          </div>
          <button onClick={() => setStep(0)} className="mt-5 inline-flex items-center gap-2 rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-white">
            <PackageSearch className="h-4 w-4" /> Back to my shelf
          </button>
          {savedScan && <p className="mt-3 text-xs text-espresso-400">Latest scan saved: {savedScan}</p>}
        </div>
      )}

      <Disclaimer className="mt-6" />
    </div>
  );
}
