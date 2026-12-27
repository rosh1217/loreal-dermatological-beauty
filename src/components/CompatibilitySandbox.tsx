import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, FlaskConical, Info, X } from 'lucide-react';
import { useProducts } from '@/lib/useProducts';
import { Product } from '@/lib/types';
import { Collision, evaluateShelf } from '@/lib/ingredientRules';

const glossary: Record<string, { plain: string; note: string }> = {
  Retinol: { plain: 'A vitamin A derivative used in many night routines.', note: 'Introduce slowly and be extra careful around other exfoliating actives.' },
  AHA: { plain: 'Alpha hydroxy acids, such as glycolic or lactic acid, that exfoliate the skin surface.', note: 'Frequency matters. Keep the rest of your routine calm when using an AHA.' },
  'Salicylic Acid': { plain: 'A beta hydroxy acid that can help lift oil and debris from pores.', note: 'It can feel drying when paired with other exfoliating products.' },
  'Vitamin C': { plain: 'An antioxidant family used in morning routines and brightening formulas.', note: 'Pairing depends on the formula and your tolerance.' },
  Niacinamide: { plain: 'A form of vitamin B3 used in many barrier and tone-supporting formulas.', note: 'Often flexible in a routine, but product formulas still matter.' },
  Ceramides: { plain: 'Skin-identical lipids that help support the moisture barrier.', note: 'A friendly companion for many active ingredients.' },
  Peptides: { plain: 'Short chains of amino acids used in many firming and conditioning formulas.', note: 'Keep the routine simple around strong acids.' },
};

function ProductSelect({ label, value, products, onChange }: { label: string; value: string; products: Product[]; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink/55">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border-[1.5px] border-ink bg-white px-3 py-3 text-sm font-bold text-ink outline-none focus:ring-2 focus:ring-cobalt">
        {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
      </select>
    </label>
  );
}

export default function CompatibilitySandbox() {
  const { products, loading } = useProducts();
  const activeProducts = products.filter((product) => product.step === 'treat');
  const first = activeProducts[0]?.id ?? '';
  const second = activeProducts[1]?.id ?? '';
  const [firstId, setFirstId] = useState('');
  const [secondId, setSecondId] = useState('');
  const [ingredient, setIngredient] = useState<string | null>(null);

  const selectedFirst = activeProducts.find((product) => product.id === (firstId || first));
  const selectedSecond = activeProducts.find((product) => product.id === (secondId || second));
  const collision = useMemo<Collision | null>(() => {
    if (!selectedFirst || !selectedSecond || selectedFirst.id === selectedSecond.id) return null;
    return evaluateShelf([
      { name: selectedFirst.name, actives: selectedFirst.actives },
      { name: selectedSecond.name, actives: selectedSecond.actives },
    ])[0] ?? null;
  }, [selectedFirst, selectedSecond]);

  const activeIngredients = Array.from(new Set([...(selectedFirst?.actives ?? []), ...(selectedSecond?.actives ?? [])]));
  const glossaryEntry = ingredient ? glossary[ingredient] : null;

  return (
    <section id="ingredient-lab" className="scroll-mt-24 rounded-[24px] border-[1.5px] border-ink bg-peach/80 p-5 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink"><FlaskConical className="h-4 w-4" /> Mix & Match Lab</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">Two serums enter. The lab tells you what to do.</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">Pick two treatment products from the approved catalogue. We’ll check the curated ingredient rules in real time and explain the result in plain English.</p></div>
        <span className="rounded-full border-[1.5px] border-ink bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase">Live sandbox</span>
      </div>
      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border-[1.5px] border-ink bg-white p-5">
          {loading ? <p className="text-sm text-ink/60">Loading treatment options…</p> : activeProducts.length < 2 ? <p className="text-sm text-ink/60">Add treatment products to the catalogue to use this sandbox.</p> : <div className="grid gap-4 sm:grid-cols-2"><ProductSelect label="Serum / treatment one" value={firstId || first} products={activeProducts} onChange={setFirstId} /><ProductSelect label="Serum / treatment two" value={secondId || second} products={activeProducts} onChange={setSecondId} /></div>}
          <div className="mt-5 flex flex-wrap gap-2">{activeIngredients.map((active) => <button key={active} type="button" onClick={() => setIngredient(active)} className="rounded-full border-[1.5px] border-ink bg-lime px-3 py-1.5 font-mono text-[10px] font-bold transition hover:bg-white">{active} <Info className="ml-1 inline h-3 w-3" /></button>)}</div>
        </div>
        <div className={`rounded-2xl border-[1.5px] border-ink p-5 ${collision?.level === 'red' ? 'bg-white' : collision?.level === 'amber' ? 'bg-sky/70' : 'bg-lime'}`} aria-live="polite">
          {collision ? <><div className="flex items-center gap-2">{collision.level === 'red' ? <AlertTriangle className="h-5 w-5 text-peach" /> : <AlertTriangle className="h-5 w-5 text-ink" />}<p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">{collision.level === 'red' ? 'Pause / split these' : 'Adjust timing'}</p></div><h3 className="mt-4 font-display text-2xl font-bold text-ink">{collision.title}</h3><p className="mt-3 text-sm font-semibold leading-relaxed text-ink/75">{collision.advice}</p><p className="mt-4 rounded-xl border border-ink/15 bg-white/60 p-3 text-xs font-bold text-ink">Try this: keep one active in the morning and the other in the evening, or ask a professional to review your shelf.</p></> : <><CheckCircle2 className="h-6 w-6 text-ink" /><h3 className="mt-4 font-display text-2xl font-bold text-ink">No collision in this pairing.</h3><p className="mt-3 text-sm font-semibold leading-relaxed text-ink/70">These two products are compatible under the curated rules. Keep monitoring how your skin feels and introduce new actives one at a time.</p></>}
        </div>
      </div>
      <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-ink/65"><ExternalLink className="h-4 w-4" /> Tap an ingredient tag to open its plain-English glossary card.</p>

      {glossaryEntry && ingredient && <div className="fixed inset-0 z-[65] flex justify-end"><button type="button" onClick={() => setIngredient(null)} className="absolute inset-0 bg-ink/40 backdrop-blur-sm" aria-label="Close ingredient glossary" /><aside className="relative h-full w-full max-w-md overflow-y-auto border-l-[1.5px] border-ink bg-playful-cream p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt">Ingredient glossary</p><h3 className="mt-2 font-display text-3xl font-bold text-ink">{ingredient}</h3></div><button type="button" onClick={() => setIngredient(null)} className="rounded-full border-[1.5px] border-ink p-2" aria-label="Close ingredient glossary"><X className="h-5 w-5" /></button></div><div className="mt-8 rounded-2xl border-[1.5px] border-ink bg-lime p-5"><p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink/60">Plain English</p><p className="mt-2 text-lg font-bold leading-relaxed text-ink">{glossaryEntry.plain}</p></div><div className="mt-4 rounded-2xl border-[1.5px] border-ink bg-white p-5"><p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink/60">Routine note</p><p className="mt-2 text-sm leading-relaxed text-ink/70">{glossaryEntry.note}</p></div><p className="mt-6 text-xs leading-relaxed text-ink/55">Ingredient explanations are educational and intentionally brief. Product formulas vary, so use the full label and professional advice when you need certainty.</p></aside></div>}
    </section>
  );
}
