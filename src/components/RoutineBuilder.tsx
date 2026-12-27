import { useMemo, useState } from 'react';
import { Check, ChevronDown, Droplets, Plus, ShoppingBag, Sparkles, Sun, Moon, Trash2 } from 'lucide-react';
import { Product } from '@/lib/types';
import { useProducts } from '@/lib/useProducts';
import { Badge } from '@/components/ui';

interface RoutineBuilderProps {
  onAddToCart: (product: Product) => void;
  cartCount: number;
}

type RoutineTime = 'am' | 'pm';

const STEP_ORDER = ['cleanse', 'treat', 'moisturise', 'protect'];
const STEP_LABELS: Record<string, string> = {
  cleanse: 'Cleanse',
  treat: 'Treat',
  moisturise: 'Moisturize',
  protect: 'SPF',
};

function sortShelf(products: Product[]) {
  return [...products].sort((a, b) => STEP_ORDER.indexOf(a.step) - STEP_ORDER.indexOf(b.step));
}

export default function RoutineBuilder({ onAddToCart, cartCount }: RoutineBuilderProps) {
  const { products, loading } = useProducts();
  const [time, setTime] = useState<RoutineTime>('am');
  const [shelf, setShelf] = useState<Record<RoutineTime, Product[]>>({ am: [], pm: [] });
  const [showOptions, setShowOptions] = useState(false);

  const currentShelf = shelf[time];
  const uniqueSteps = new Set([...shelf.am, ...shelf.pm].map((product) => product.step)).size;
  const stepsRemaining = Math.max(0, 4 - uniqueSteps);
  const discount = uniqueSteps >= 4 ? 15 : uniqueSteps >= 3 ? 10 : 0;

  const options = useMemo(() => {
    const selectedIds = new Set(currentShelf.map((product) => product.id));
    const filtered = products.filter((product) => !selectedIds.has(product.id));
    return time === 'am' ? filtered : filtered.filter((product) => product.step !== 'protect');
  }, [currentShelf, products, time]);

  const addToShelf = (product: Product) => {
    setShelf((current) => ({ ...current, [time]: sortShelf([...current[time], product]) }));
    setShowOptions(false);
    onAddToCart(product);
  };

  const removeFromShelf = (productId: string) => {
    setShelf((current) => ({ ...current, [time]: current[time].filter((product) => product.id !== productId) }));
  };

  return (
    <section id="routine-builder" className="scroll-mt-24 rounded-[24px] border-[1.5px] border-ink bg-white p-5 shadow-[8px_8px_0_#18181B] md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt"><Sparkles className="h-4 w-4" /> Build your shelf</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">Your routine, but make it make sense.</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/65">Tap products into your AM or PM shelf. We order them from cleanse to treatment to moisture, then keep SPF in the morning where it belongs.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-lime px-4 py-2 font-mono text-xs font-bold"><ShoppingBag className="h-4 w-4" /> {cartCount} in bag</div>
      </div>

      <div className="mt-7 rounded-2xl border-[1.5px] border-ink bg-playful-cream p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => setTime('am')} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${time === 'am' ? 'bg-cobalt text-white' : 'border-[1.5px] border-ink bg-white text-ink'}`}><Sun className="h-4 w-4" /> AM</button>
            <button type="button" onClick={() => setTime('pm')} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${time === 'pm' ? 'bg-ink text-white' : 'border-[1.5px] border-ink bg-white text-ink'}`}><Moon className="h-4 w-4" /> PM</button>
          </div>
          <p className="font-mono text-xs font-bold text-ink/60">{currentShelf.length} products / {time.toUpperCase()} shelf</p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {STEP_ORDER.map((step) => {
            const product = currentShelf.find((item) => item.step === step);
            const isOptional = time === 'pm' && step === 'protect';
            return (
              <div key={step} className={`min-h-36 rounded-2xl border-[1.5px] border-dashed border-ink/35 p-3 ${product ? 'bg-white' : 'bg-white/50'}`}>
                <div className="flex items-center justify-between gap-2"><p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink/55">{STEP_LABELS[step]}</p>{product && <Check className="h-4 w-4 text-cobalt" />}</div>
                {product ? (
                  <div className="mt-4">
                    <p className="text-sm font-bold leading-tight text-ink">{product.name}</p>
                    <p className="mt-1 text-[11px] text-ink/55">{product.brand}</p>
                    <button type="button" onClick={() => removeFromShelf(product.id)} className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-peach hover:text-ink"><Trash2 className="h-3 w-3" /> Remove</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setShowOptions(true)} className="mt-5 flex w-full flex-col items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-white/60 py-3 text-center text-xs font-bold text-ink/50 transition hover:border-cobalt hover:text-cobalt"><Plus className="h-5 w-5" /> {isOptional ? 'Optional' : 'Tap to add'}</button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-ink/10 pt-4">
          <div><p className="text-sm font-bold text-ink">Bundle progress</p><p className="mt-0.5 font-mono text-xs text-ink/55">{discount >= 15 ? '15% unlocked — your shelf is complete.' : `Add ${stepsRemaining} more ${stepsRemaining === 1 ? 'step' : 'steps'} to unlock ${discount >= 10 ? '15' : '10'}% off.`}</p></div>
          <div className="h-3 w-full max-w-xs overflow-hidden rounded-full border-[1.5px] border-ink bg-white"><div className="h-full bg-lime transition-all duration-500" style={{ width: `${(uniqueSteps / 4) * 100}%` }} /></div>
        </div>
      </div>

      {showOptions && (
        <div className="mt-5 rounded-2xl border-[1.5px] border-ink bg-sky/40 p-4">
          <div className="flex items-center justify-between gap-3"><div><p className="font-display text-xl font-bold">Pick a product</p><p className="text-xs text-ink/60">Approved sample catalogue · tap to add to {time.toUpperCase()}</p></div><button type="button" onClick={() => setShowOptions(false)} className="rounded-full border-[1.5px] border-ink bg-white p-1.5" aria-label="Close product picker"><ChevronDown className="h-4 w-4 rotate-180" /></button></div>
          {loading ? <p className="mt-4 text-sm text-ink/60">Loading shelf options…</p> : <div className="mt-4 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{options.slice(0, 12).map((product) => <button type="button" key={product.id} onClick={() => addToShelf(product)} className="flex items-start gap-3 rounded-xl border-[1.5px] border-ink bg-white p-3 text-left transition hover:-translate-y-0.5 hover:bg-lime"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cobalt text-white"><Plus className="h-4 w-4" /></span><span><span className="block text-xs font-bold leading-tight text-ink">{product.name}</span><span className="mt-1 block text-[10px] text-ink/55">{product.brand} · €{Number(product.price_eur).toFixed(2)}</span></span></button>)}</div>}
        </div>
      )}
      <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-ink/55"><Droplets className="h-4 w-4 text-sky" /> Viscosity order is simplified to cleanse → treat → moisturize → SPF for this prototype.</p>
    </section>
  );
}
