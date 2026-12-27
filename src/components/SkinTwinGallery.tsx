import { useMemo, useState } from 'react';
import { BadgeCheck, ChevronLeft, ChevronRight, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useLocale } from '@/lib/i18n';

const reviews = [
  { id: 'a', skinType: 'Combination', concern: 'Texture', climate: 'Humid', time: '8 weeks', before: 'https://images.pexels.com/photos/5938532/pexels-photo-5938532.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', after: 'https://images.pexels.com/photos/5938642/pexels-photo-5938642.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', quote: 'A calmer routine made it easier to understand what my skin liked.' },
  { id: 'b', skinType: 'Dry', concern: 'Barrier', climate: 'Dry', time: '6 weeks', before: 'https://images.pexels.com/photos/8140902/pexels-photo-8140902.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', after: 'https://images.pexels.com/photos/8131567/pexels-photo-8131567.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', quote: 'The useful part was the consistency, not adding ten new products.' },
];

const filters = ['All', 'Combination', 'Dry', 'Texture', 'Barrier', 'Humid', 'Dry climate'];

export default function SkinTwinGallery() {
  const { t } = useLocale();
  const [activeFilter, setActiveFilter] = useState('All');
  const [matched, setMatched] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [position, setPosition] = useState(52);

  const visibleReviews = useMemo(() => {
    if (matched) return reviews.filter((review) => review.skinType === 'Combination' || review.concern === 'Texture');
    if (activeFilter === 'All') return reviews;
    if (activeFilter === 'Dry climate') return reviews.filter((review) => review.climate === 'Dry');
    return reviews.filter((review) => review.skinType === activeFilter || review.concern === activeFilter || review.climate === activeFilter);
  }, [activeFilter, matched]);

  const review = visibleReviews[reviewIndex % Math.max(visibleReviews.length, 1)] ?? reviews[0];

  return (
    <section id="skin-twins" className="scroll-mt-24 rounded-[24px] border-[1.5px] border-ink bg-sky/70 p-5 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink"><Sparkles className="h-4 w-4" /> {t('twins.eyebrow')}</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">{t('twins.heading')}</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{t('twins.sub')}</p></div>
        <button type="button" onClick={() => setMatched((value) => !value)} className={`inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink px-4 py-2.5 text-xs font-bold transition ${matched ? 'bg-lime' : 'bg-white'}`}><SlidersHorizontal className="h-4 w-4" /> {matched ? t('twins.matching') : t('twins.match')}</button>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar">{filters.map((filter) => <button key={filter} type="button" onClick={() => { setActiveFilter(filter); setReviewIndex(0); }} className={`shrink-0 rounded-full border-[1.5px] border-ink px-3 py-1.5 font-mono text-[10px] font-bold transition ${activeFilter === filter ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-lime'}`}>{filter}</button>)}</div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white">
            <img src={review.after} alt="Illustrative skincare review portrait" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${position}%` }}><img src={review.before} alt="Illustrative skincare review portrait before routine" className="h-full w-full max-w-none object-cover" style={{ width: 'calc(100% / var(--clip, 0.52))' }} /></div>
            <div className="pointer-events-none absolute inset-y-0 flex w-0.5 items-center justify-center bg-white shadow-[0_0_0_1.5px_#18181B]" style={{ left: `${position}%` }}><span className="pointer-events-auto flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-[1.5px] border-ink bg-lime"><SlidersHorizontal className="h-4 w-4 rotate-90" /></span></div>
            <div className="absolute left-3 top-3 rounded-full border-[1.5px] border-ink bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase">{t('twins.before')}</div><div className="absolute right-3 top-3 rounded-full border-[1.5px] border-ink bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase">{t('twins.after')}</div>
            <input type="range" min="10" max="90" value={position} onChange={(event) => setPosition(Number(event.target.value))} className="absolute inset-x-3 bottom-3 z-10 w-[calc(100%-1.5rem)] accent-[#2B59FF]" aria-label="Compare before and after images" />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3"><p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink/55">{t('twins.lighting')}</p><span className="flex items-center gap-1 rounded-full border border-ink bg-white px-2.5 py-1 text-[10px] font-bold"><BadgeCheck className="h-3 w-3 text-cobalt" /> {t('twins.lightingBadge')}</span></div>
        </div>
        <div className="rounded-2xl border-[1.5px] border-ink bg-white p-5">
          <div className="flex items-center justify-between gap-3"><p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-cobalt">{t('twins.context')}</p><p className="font-mono text-xs font-bold text-ink/55">{t('twins.matches', { n: visibleReviews.length })}</p></div>
          <h3 className="mt-4 font-display text-2xl font-bold text-ink">{review.skinType} skin · {review.concern}</h3>
          <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-bold text-white">{review.climate} climate</span><span className="rounded-full bg-lime px-3 py-1 font-mono text-[10px] font-bold">{review.time} used</span></div>
          <p className="mt-6 text-lg font-semibold leading-relaxed text-ink">“{review.quote}”</p>
          <div className="mt-8 flex items-center justify-between border-t-[1.5px] border-ink/10 pt-4"><button type="button" onClick={() => setReviewIndex((value) => (value - 1 + visibleReviews.length) % Math.max(visibleReviews.length, 1))} className="rounded-full border-[1.5px] border-ink p-2 transition hover:bg-lime" aria-label="Previous review"><ChevronLeft className="h-4 w-4" /></button><p className="font-mono text-[10px] font-bold uppercase text-ink/50">{(reviewIndex % Math.max(visibleReviews.length, 1)) + 1} / {visibleReviews.length}</p><button type="button" onClick={() => setReviewIndex((value) => (value + 1) % Math.max(visibleReviews.length, 1))} className="rounded-full border-[1.5px] border-ink p-2 transition hover:bg-lime" aria-label="Next review"><ChevronRight className="h-4 w-4" /></button></div>
        </div>
      </div>
    </section>
  );
}
