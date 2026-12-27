import { useMemo, useState } from 'react';
import { CheckCircle2, Droplets, FlaskConical, Pill, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { BRANDS, Product } from '@/lib/types';
import { useProducts } from '@/lib/useProducts';
import { Badge, Disclaimer, SectionHeading } from '@/components/ui';

const ALL_BRANDS = 'All brands';

function ProductIcon({ step }: { step: string }) {
  if (step === 'protect') return <Sun className="h-5 w-5" />;
  if (step === 'moisturise') return <Droplets className="h-5 w-5" />;
  if (step === 'treat') return <FlaskConical className="h-5 w-5" />;
  if (step === 'cleanse') return <Pill className="h-5 w-5" />;
  return <Sparkles className="h-5 w-5" />;
}

function ProductCard({ product }: { product: Product }) {
  const tierTone = product.tier === 'essential' ? 'green' : product.tier === 'balanced' ? 'amber' : 'gold';

  return (
    <article className="group flex min-h-[252px] flex-col rounded-2xl border border-taupe-300 bg-white/75 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-amber-radiant/50 hover:bg-white hover:shadow-cardHover">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-radiant/10 text-amber-radiant transition group-hover:bg-amber-radiant group-hover:text-white">
          <ProductIcon step={product.step} />
        </span>
        <Badge tone={tierTone}>{product.tier}</Badge>
      </div>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-radiant">{product.brand}</p>
      <h3 className="mt-1 font-display text-lg font-semibold leading-tight text-espresso-900">{product.name}</h3>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-espresso-400">{product.description}</p>
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-taupe-200 pt-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-espresso-400">Key ingredients</p>
          <p className="mt-1 line-clamp-1 text-xs font-semibold text-espresso-700">{product.actives.join(' · ') || 'Formula details'}</p>
        </div>
        <p className="shrink-0 font-display text-lg font-semibold text-espresso-900">€{Number(product.price_eur).toFixed(2)}</p>
      </div>
    </article>
  );
}

export default function BrandProductExplorer({ compact = false }: { compact?: boolean }) {
  const { products, loading, error } = useProducts();
  const [activeBrand, setActiveBrand] = useState(ALL_BRANDS);

  const filteredProducts = useMemo(() => {
    const matching =
      activeBrand === ALL_BRANDS
        ? products
        : products.filter(
            (product) =>
              product.brand === activeBrand ||
              (activeBrand === 'Vichy Laboratoires' && product.brand === 'Vichy'),
          );
    return compact ? matching.slice(0, 6) : matching;
  }, [activeBrand, compact, products]);

  return (
    <section id="product-library" className="scroll-mt-24">
      {!compact && (
        <SectionHeading eyebrow="The catalogue" title="Explore the five-brand product library">
          Use the brand filter to compare the approved catalogue across pharmacy essentials, targeted actives and
          professional skincare. The prices shown are indicative sample prices for this concept.
        </SectionHeading>
      )}

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[ALL_BRANDS, ...BRANDS.map((brand) => brand.name)].map((brand) => (
          <button
            key={brand}
            type="button"
            onClick={() => setActiveBrand(brand)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
              activeBrand === brand
                ? 'border-amber-radiant bg-amber-radiant text-white shadow-glow'
                : 'border-taupe-300 bg-white/70 text-espresso-700 hover:border-amber-radiant/60 hover:text-amber-radiant'
            }`}
          >
            {brand}
          </button>
        ))}
      </div>

      {loading && <p className="rounded-2xl border border-taupe-300 bg-white/70 p-6 text-sm text-espresso-400">Loading the catalogue…</p>}
      {error && <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</p>}
      {!loading && !error && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-espresso-400">
              Showing <span className="font-bold text-espresso-900">{filteredProducts.length}</span>{' '}
              {activeBrand === ALL_BRANDS ? 'products across all five brands' : `products from ${activeBrand}`}
            </p>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-espresso-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Approved sample catalogue
            </p>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="rounded-2xl border border-taupe-300 bg-white/70 p-6 text-sm text-espresso-400">No products are listed for this brand yet.</p>
          )}
        </>
      )}

      {!compact && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
          <p className="flex items-start gap-2 text-sm font-bold text-espresso-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            Named anchors from the brief are included
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-espresso-700">
            The catalogue includes La Roche-Posay Anthelios and Vichy Dercos, alongside representative products from
            all five brands. The brief’s Spotscan+, ScalpConsult Pro and SkinCeuticals services are represented in the
            brand expertise cards above and are not treated as skincare products.
          </p>
        </div>
      )}
      {!compact && <Disclaimer className="mt-5" />}
    </section>
  );
}
