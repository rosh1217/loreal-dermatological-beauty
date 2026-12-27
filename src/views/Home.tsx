import { ReactNode, useMemo, useState } from 'react';
import { ArrowRight, ChevronRight, FlaskConical, HeartPulse, Leaf, Radar, ScanFace, ShieldCheck, ShoppingBag, Sparkles, Stethoscope, Tag, Wallet, X } from 'lucide-react';
import { BRANDS, Product } from '@/lib/types';
import { useProducts } from '@/lib/useProducts';
import { useLocale } from '@/lib/i18n';
import { useSkinScan } from '@/lib/SkinScanContext';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import RoutineBuilder from '@/components/RoutineBuilder';
import CompatibilitySandbox from '@/components/CompatibilitySandbox';
import SkinTwinGallery from '@/components/SkinTwinGallery';
import ClinicalReceipts from '@/components/ClinicalReceipts';
import BeautyTechStudio from '@/components/BeautyTechStudio';
import ResearchDesk from '@/components/ResearchDesk';

const fallbackHeroImage = 'https://images.pexels.com/photos/8140902/pexels-photo-8140902.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const luxuryHeroImage = '/images/luxury-hero.jpg';

const BRAND_VISUALS: Record<string, { monogram: string; tone: string; subtitle: string }> = {
  'La Roche-Posay': { monogram: 'LRP', tone: 'from-white via-ivory-100 to-blush/55', subtitle: 'Sensitive Skin' },
  'CeraVe': { monogram: 'CV', tone: 'from-white via-ivory-100 to-[#E3EBE8]', subtitle: 'Barrier Care' },
  'Vichy Laboratoires': { monogram: 'VL', tone: 'from-white via-ivory-100 to-blush/65', subtitle: 'Volcanic Care' },
  'SkinCeuticals': { monogram: 'SC', tone: 'from-white via-ivory-100 to-[#EEE2DA]', subtitle: 'Antioxidants' },
  'SkinBetter Science': { monogram: 'SB', tone: 'from-white via-ivory-100 to-[#EAE0EC]', subtitle: 'Biotech Care' },
};

const CONCERNS = [
  { id: 'all', label: '#Everything' },
  { id: 'barrier', label: '#BarrierRepair' },
  { id: 'acne', label: '#AcneMarks' },
  { id: 'glass', label: '#GlassSkin' },
  { id: 'oil', label: '#OilControl' },
] as const;

type ConcernId = (typeof CONCERNS)[number]['id'];

function matchesConcern(product: Product, concern: ConcernId) {
  if (concern === 'all') return true;
  const text = `${product.name} ${product.description} ${product.actives.join(' ')} ${product.category}`.toLowerCase();
  if (concern === 'barrier') return /ceramide|panthenol|barrier|hyaluronic|moistur|cicaplast/.test(text);
  if (concern === 'acne') return /blemish|acne|salicylic|lha|effaclar|zinc/.test(text);
  if (concern === 'glass') return /hyaluronic|vitamin c|peptide|hydr|aqualia|phloretin/.test(text);
  return /foaming|oily|salicylic|zinc|effaclar|renewing sa/.test(text);
}

const STEP_PHOTOS: Record<string, string> = {
  cleanse: '/images/products/cleanse.jpg',
  treat: '/images/products/treat.jpg',
  moisturise: '/images/products/moisturise.jpg',
  protect: '/images/products/protect.jpg',
};

function ProductTile({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  const { t, formatPrice } = useLocale();
  const visual = BRAND_VISUALS[product.brand] || BRAND_VISUALS['Vichy Laboratoires'];
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = !imgFailed ? product.image_url || STEP_PHOTOS[product.step] || STEP_PHOTOS.treat : null;

  return (
    <article className="group flex h-full flex-col rounded-card border border-soft-border bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-champagne/70 hover:shadow-cardHover">
      <div className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${visual.tone}`}>
        {photoSrc ? (
          <img
            src={photoSrc}
            alt={`${product.brand} ${product.name}`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-20 w-16 flex-col items-center justify-center rounded-xl border border-champagne/40 bg-white/95 shadow-md">
            <span className="font-display text-sm font-semibold text-aubergine">{visual.monogram}</span>
            <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-plum">{product.step}</span>
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-full border border-champagne/40 bg-white/92 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-aubergine shadow-sm">
          {product.tier}
        </span>
      </div>
      <div className="mt-4 flex flex-1 flex-col text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-plum">{product.brand}</p>
        <h3 className="mt-1 min-h-11 font-display text-base font-semibold leading-snug text-aubergine">{product.name}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-[14px] font-medium leading-relaxed text-aubergine/85">{product.description}</p>
        <p className="mt-3 font-mono text-sm font-bold text-aubergine">{formatPrice(Number(product.price_eur))}</p>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-dusty-rose px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-plum"
        >
          <ShoppingBag className="h-3.5 w-3.5" /> {t('product.add')}
        </button>
      </div>
    </article>
  );
}

function CartDrawer({ items, open, onClose, onRemove, onAuth }: { items: Product[]; open: boolean; onClose: () => void; onRemove: (id: string) => void; onAuth: () => void }) {
  const { t, formatPrice } = useLocale();
  if (!open) return null;
  const subtotal = items.reduce((total, product) => total + Number(product.price_eur), 0);
  const discount = items.length >= 4 ? subtotal * 0.15 : items.length >= 3 ? subtotal * 0.1 : 0;
  return (
    <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button type="button" onClick={onClose} className="absolute inset-0 bg-ink/50 backdrop-blur-sm" aria-label="Close bag" />
      <aside className="relative flex h-full w-full max-w-md flex-col border-l-[1.5px] border-ink bg-playful-cream p-5 shadow-2xl md:p-7">
        <div className="flex items-start justify-between gap-3 border-b-[1.5px] border-ink/15 pb-5"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt">{t('cart.eyebrow')}</p><h2 id="cart-title" className="mt-1 font-display text-3xl font-bold text-ink">{t('cart.title')}</h2></div><button type="button" onClick={onClose} className="rounded-full border-[1.5px] border-ink p-2" aria-label="Close bag"><X className="h-5 w-5" /></button></div>
        <div className="flex-1 overflow-y-auto py-5">{items.length === 0 ? <div className="rounded-2xl border-[1.5px] border-dashed border-ink/30 bg-white/60 p-6 text-center"><ShoppingBag className="mx-auto h-8 w-8 text-cobalt" /><p className="mt-3 font-display text-xl font-bold text-ink">{t('cart.emptyTitle')}</p><p className="mt-2 text-sm text-ink/60">{t('cart.emptySub')}</p></div> : <div className="space-y-3">{items.map((product) => <div key={product.id} className="flex items-start justify-between gap-3 rounded-xl border-[1.5px] border-ink bg-white p-3"><div><p className="text-sm font-bold text-ink">{product.name}</p><p className="mt-1 text-[11px] text-ink/55">{product.brand} · {product.step}</p></div><div className="text-right"><p className="font-mono text-xs font-bold">{formatPrice(Number(product.price_eur))}</p><button type="button" onClick={() => onRemove(product.id)} className="mt-2 text-[10px] font-bold text-peach">{t('cart.remove')}</button></div></div>)}</div>}</div>
        <div className="border-t-[1.5px] border-ink/15 pt-5"><div className="flex items-center justify-between text-sm font-bold text-ink"><span>{t('cart.subtotal')}</span><span className="font-mono">{formatPrice(subtotal)}</span></div>{discount > 0 && <div className="mt-2 flex items-center justify-between text-xs font-bold text-cobalt"><span>{t('cart.discount')}</span><span className="font-mono">-{formatPrice(discount)}</span></div>}<button type="button" onClick={onAuth} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cobalt px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110">{t('cart.checkout')} <ArrowRight className="h-4 w-4" /></button><p className="mt-3 text-center text-[10px] leading-relaxed text-ink/50">{t('cart.note')}</p></div>
      </aside>
    </div>
  );
}

export default function Home({
  onExplore,
  onOpenScan,
  onOpenSmartRoutine,
  onOpenDashboardTab,
  accountSlot,
}: {
  onExplore: () => void;
  onOpenScan: () => void;
  onOpenSmartRoutine?: () => void;
  onOpenDashboardTab?: (tab: 'loop' | 'radar' | 'budget') => void;
  accountSlot?: ReactNode;
}) {
  const { t, locale, formatPrice } = useLocale();
  const { products, loading } = useProducts();
  const { scan } = useSkinScan();
  const [activeConcern, setActiveConcern] = useState<ConcernId>('all');
  const [cart, setCart] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [heroSrc, setHeroSrc] = useState(luxuryHeroImage);

  const scanScore = scan.scores
    ? Math.round((scan.scores.hydration + scan.scores.redness + scan.scores.barrier + scan.scores.budgetFit) / 4)
    : null;

  const filteredProducts = useMemo(() => products.filter((product) => matchesConcern(product, activeConcern)).slice(0, 8), [activeConcern, products]);
  const addToCart = (product: Product) => setCart((current) => current.some((item) => item.id === product.id) ? current : [...current, product]);
  const removeFromCart = (id: string) => setCart((current) => current.filter((product) => product.id !== id));
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="playful-page min-h-screen animate-fadeIn" key={locale.id}>
      <div className="bg-aubergine px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white/95">
        {t('announce')}
      </div>

      {/* Luxury Header */}
      <header className="sticky top-0 z-40 border-b border-soft-border bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold uppercase tracking-[0.28em] text-aubergine md:text-xl">
              L’ORÉAL
            </span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-plum">
              Dermatological Beauty
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-[11px] font-bold uppercase tracking-[0.16em] text-body-grey lg:flex">
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-dusty-rose transition hover:text-plum">Home</button>
            <button type="button" onClick={() => scrollTo('brands')} className="transition hover:text-aubergine">Brands</button>
            <button type="button" onClick={() => scrollTo('shop')} className="transition hover:text-aubergine">{t('nav.shop')}</button>
            <button type="button" onClick={onOpenScan} className="transition hover:text-aubergine">Skin Scan</button>
            <button type="button" onClick={() => scrollTo('features')} className="transition hover:text-aubergine">Technology</button>
          </nav>

          <div className="flex items-center gap-2">
            {accountSlot}
            <LocaleSwitcher />
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-full border border-soft-border bg-white px-3.5 py-2 text-xs font-semibold text-aubergine transition hover:border-champagne hover:bg-blush/35"
            >
              <ShoppingBag className="h-4 w-4 text-aubergine" />
              <span className="font-mono text-[11px] text-dusty-rose">{cart.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="bg-ivory-100">
        {/* Cinematic Blush Hero Banner */}
        <section className="relative overflow-hidden bg-gradient-to-r from-[#DFC7C1] via-blush to-[#F3E6E2]">
          <img
            src={heroSrc}
            onError={() => setHeroSrc(fallbackHeroImage)}
            alt="Luxury dermatological skincare bottles on natural stone with soft blush lighting and delicate flowers"
            className="h-[460px] w-full object-cover object-center md:h-[560px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF6F1]/92 via-[#EAD5D0]/70 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
              <div className="max-w-lg animate-slideUp">
                <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-dusty-rose">
                  Dermatological Beauty
                </p>
                <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-aubergine md:text-6xl">
                  Radiant Skin.<br />Real Science.
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-body-grey md:text-base">
                  Elevated skincare routines shaped by five dermatologist-trusted brands, smart ingredient guidance, and pharmacist or doctor review.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('shop')}
                    className="rounded-full bg-dusty-rose px-7 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-glow transition hover:bg-plum"
                  >
                    Explore Products
                  </button>
                  <button
                    type="button"
                    onClick={onOpenScan}
                    className="inline-flex items-center gap-2 rounded-full border border-aubergine/30 bg-white/90 px-7 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-aubergine backdrop-blur transition hover:border-champagne hover:bg-white"
                  >
                    <ScanFace className="h-4 w-4 text-dusty-rose" /> Scan Your Skin
                  </button>
                </div>
                {scanScore !== null && (
                  <button
                    type="button"
                    onClick={onOpenSmartRoutine ?? onOpenScan}
                    className="mt-5 inline-flex items-center gap-3 rounded-full border border-champagne/60 bg-white/90 px-4 py-2 text-left text-xs font-semibold text-aubergine shadow-sm transition hover:bg-white"
                  >
                    <span className="font-mono font-bold text-plum">{scanScore}/100</span>
                    <span>View Smart Routine →</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Overlapping Refined Benefits Strip */}
        <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 md:px-8">
          <div className="grid gap-4 rounded-card border border-soft-border bg-white px-6 py-5 shadow-card sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Leaf, title: 'Skin-First Formulas', sub: 'Thoughtfully curated actives' },
              { icon: FlaskConical, title: 'Clinically Informed', sub: 'Dermatologist-developed brands' },
              { icon: Stethoscope, title: 'Professional Loop', sub: 'Pharmacist & doctor review' },
              { icon: ShieldCheck, title: 'Consent & Safety', sub: 'Guidance only, never diagnosis' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/45 text-dusty-rose">
                  <item.icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-xs font-bold text-aubergine">{item.title}</p>
                  <p className="text-[11px] text-body-grey">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Circular Five Brands Showcase (Velvetique-inspired) */}
        <section id="brands" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-8">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-dusty-rose">Our Division</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-aubergine md:text-4xl">
              Explore Our Five Brands
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {BRANDS.map((brand) => {
              const visual = BRAND_VISUALS[brand.name] || BRAND_VISUALS['Vichy Laboratoires'];
              return (
                <button
                  key={brand.name}
                  type="button"
                  onClick={() => scrollTo('shop')}
                  className="group flex flex-col items-center text-center"
                >
                  <div className={`flex h-28 w-28 items-center justify-center rounded-full border border-champagne/40 bg-gradient-to-br ${visual.tone} shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-105 group-hover:border-champagne group-hover:shadow-cardHover md:h-32 md:w-32`}>
                    <div className="flex flex-col items-center">
                      <span className="font-display text-2xl font-semibold tracking-wide text-aubergine">
                        {visual.monogram}
                      </span>
                      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                        Est. {brand.founded}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3.5 text-xs font-bold uppercase tracking-[0.12em] text-aubergine transition group-hover:text-plum">
                    {brand.name}
                  </p>
                  <p className="mt-1 text-[11px] text-body-grey">{visual.subtitle}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Editorial Split Banner (Velvetique-inspired) */}
        <section className="mx-auto max-w-7xl px-4 pb-14 md:px-8">
          <div className="grid overflow-hidden rounded-[22px] border border-soft-border bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex flex-col justify-center bg-dusty-rose px-8 py-12 text-white md:px-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/80">
                Guided Skincare Technology
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
                Personalise Your Routine in Minutes
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/90">
                Upload up to five close-up photos, share your skin concerns, sensitivities, and monthly budget, then connect directly to your Budget-Smart Routine or request professional review.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenScan}
                  className="rounded-full bg-white px-7 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-aubergine transition hover:bg-aubergine hover:text-white"
                >
                  Start Skin Scan
                </button>
                <button
                  type="button"
                  onClick={() => (onOpenDashboardTab ? onOpenDashboardTab('budget') : scrollTo('routine-builder'))}
                  className="rounded-full border border-white/50 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-white/15"
                >
                  Smart Routine
                </button>
              </div>
            </div>
            <div className="relative min-h-[280px] overflow-hidden bg-blush/40">
              <img
                src={heroSrc}
                onError={() => setHeroSrc(fallbackHeroImage)}
                alt="Minimalist luxury skincare arrangement"
                className="h-full w-full object-cover object-right transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>
        </section>

        {/* Core 4 Features Showcase */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 md:px-8">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-dusty-rose">Connected Tools</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-aubergine md:text-4xl">
              Technology Guided by Care
            </h2>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Skin Scan', desc: 'Upload up to 5 close-up photos, answer a guided questionnaire, and review before sharing.', icon: ScanFace, accent: 'bg-blush/50 text-aubergine', action: onOpenScan, cta: 'Start Scan' },
              { title: 'Pharmacist & Doctor Loop', desc: 'Request human review with explicit consent before sharing photos or health answers.', icon: HeartPulse, accent: 'bg-lilac text-plum', action: () => onOpenDashboardTab ? onOpenDashboardTab('loop') : onExplore(), cta: 'Request Review' },
              { title: 'Ingredient Collision Radar', desc: 'Spot active ingredient clashes early with clear green, amber, and red indicators.', icon: Radar, accent: 'bg-ivory-200 text-aubergine', action: () => onOpenDashboardTab ? onOpenDashboardTab('radar') : scrollTo('ingredient-lab'), cta: 'Check Actives' },
              { title: 'Budget-Smart Routine', desc: 'Morning and evening routines matched to your skin profile and monthly budget.', icon: Wallet, accent: 'bg-[#477A65]/12 text-[#335C4B]', action: () => onOpenDashboardTab ? onOpenDashboardTab('budget') : scrollTo('routine-builder'), cta: 'Open Routine' },
            ].map((f) => (
              <button
                key={f.title}
                type="button"
                onClick={f.action}
                className="group luxury-card flex h-full flex-col p-6 text-left"
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${f.accent} transition group-hover:bg-dusty-rose group-hover:text-white`}>
                  <f.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-aubergine">{f.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-body-grey">{f.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-dusty-rose transition group-hover:text-plum">
                  {f.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="shop" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-8"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt">{t('shop.eyebrow')}</p><h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink">{t('shop.heading')}</h2></div><p className="max-w-sm text-sm font-semibold leading-relaxed text-ink/55">{t('shop.sub')}</p></div><div className="mt-6 flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">{CONCERNS.map((concern) => <button key={concern.id} type="button" onClick={() => setActiveConcern(concern.id)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-plum/40 ${activeConcern === concern.id ? 'bg-plum text-white shadow-sm' : 'bg-ivory-200/80 text-aubergine/80 hover:bg-blush/65 hover:text-aubergine'}`}>{concern.label}</button>)}</div>{loading ? <p className="mt-8 rounded-2xl border-[1.5px] border-ink bg-white p-6 text-sm font-bold">{t('shop.loading')}</p> : <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filteredProducts.map((product) => <ProductTile key={product.id} product={product} onAdd={addToCart} />)}</div>}{!loading && filteredProducts.length === 0 && <p className="mt-8 rounded-2xl border-[1.5px] border-ink bg-lime p-6 text-sm font-bold">{t('shop.empty')}</p>}<div className="mt-6 flex flex-wrap items-center justify-between gap-3"><p className="flex items-center gap-2 text-xs font-semibold text-ink/55"><Tag className="h-4 w-4 text-cobalt" /> {t('shop.priceNote')} {locale.currency !== 'EUR' && <span className="font-mono text-[10px] uppercase">· EUR → {locale.currency}</span>}</p><button type="button" onClick={onExplore} className="inline-flex items-center gap-2 text-sm font-bold text-cobalt">{t('shop.saveProfile')} <ChevronRight className="h-4 w-4" /></button></div></section>

        <div className="mx-auto max-w-7xl space-y-12 px-4 pb-14 md:px-8"><RoutineBuilder onAddToCart={addToCart} cartCount={cart.length} /><CompatibilitySandbox /><ClinicalReceipts /><SkinTwinGallery /><BeautyTechStudio /><ResearchDesk /></div>
      </main>
      <footer className="border-t border-champagne/30 bg-aubergine text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          <div className="grid gap-8 border-b border-white/10 pb-8 md:grid-cols-3">
            <div>
              <p className="font-display text-2xl font-semibold text-white">L’Oréal Dermatological Beauty</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/65">
                A luxury dermatological skincare platform connecting five iconic brands with pharmacist and doctor guidance.
              </p>
            </div>
            <div className="space-y-2 text-xs text-white/75">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne">Explore</p>
              <button type="button" onClick={onOpenScan} className="block hover:text-white">Skin Scan</button>
              <button type="button" onClick={() => onOpenDashboardTab ? onOpenDashboardTab('budget') : scrollTo('routine-builder')} className="block hover:text-white">Budget-Smart Routine</button>
              <button type="button" onClick={() => onOpenDashboardTab ? onOpenDashboardTab('radar') : scrollTo('ingredient-lab')} className="block hover:text-white">Ingredient Collision Radar</button>
              <button type="button" onClick={() => onOpenDashboardTab ? onOpenDashboardTab('loop') : onExplore()} className="block hover:text-white">Pharmacist &amp; Doctor Loop</button>
            </div>
            <div className="space-y-2 text-xs text-white/75">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne">Guidance Notice</p>
              <p className="leading-relaxed text-white/65">
                These tools provide skincare guidance only. They do not diagnose, treat or prescribe medication. Always consult a pharmacist or dermatologist for serious or unclear concerns.
              </p>
            </div>
          </div>
          <p className="pt-6 text-[11px] text-white/45">
            Prototype concept for L’Oréal Dermatological Beauty. Product data and prices are illustrative samples for demonstration.
          </p>
        </div>
      </footer>
      <CartDrawer items={cart} open={cartOpen} onClose={() => setCartOpen(false)} onRemove={removeFromCart} onAuth={onExplore} />
    </div>
  );
}
