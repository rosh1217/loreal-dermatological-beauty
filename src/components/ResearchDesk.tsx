import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, Globe2, X } from 'lucide-react';

const references = [
  {
    icon: Globe2,
    eyebrow: 'Global access to care',
    title: 'Skin Observatory',
    summary:
      'A global study mapping access to dermatological care across WHO Member States. Its evidence highlights workforce gaps, barriers to care and the places where skin-health support is hardest to reach.',
    whyItMatters:
      'It keeps skin health grounded in access and equity: where someone lives should not determine whether they can reach dermatological care.',
    href: 'https://skinobservatory.org/',
    source: 'Skin Observatory study',
    tone: 'bg-amber-50/80 border-amber-200',
  },
  {
    icon: BookOpen,
    eyebrow: 'Inclusive clinical education',
    title: 'ILDS Image Gallery',
    summary:
      'An open-access, peer-reviewed image gallery created for dermatology education across skin colours, types and tones.',
    whyItMatters:
      'It supports more inclusive learning and helps professionals build visual knowledge that reflects the diversity of real patients.',
    href: 'https://ildsdermgallery.org/',
    source: 'International League of Dermatological Societies',
    tone: 'bg-sky-50/80 border-sky-200',
  },
] as const;

export default function ResearchDesk() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <section className="glass-card mt-10 overflow-hidden border-espresso-900/10 bg-espresso-900 p-6 text-white md:p-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Research desk</p>
            <h3 className="mt-2 font-display text-2xl font-semibold md:text-3xl">Skin health is bigger than a product shelf.</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Explore the research and education references behind a more inclusive, access-aware approach to dermatological care.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-bold text-espresso-900 transition hover:brightness-110"
          >
            Open research desk <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {references.map(({ icon: Icon, title, eyebrow }) => (
            <div key={title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <Icon className="h-5 w-5 shrink-0 text-gold-light" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">{eyebrow}</p>
                <p className="mt-0.5 text-sm font-semibold text-white">{title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="research-desk-title">
          <button
            type="button"
            aria-label="Close research desk"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-espresso-900/45 backdrop-blur-sm"
          />
          <aside className="relative h-full w-full max-w-xl overflow-y-auto border-l border-taupe-300 bg-ivory-100 px-5 py-6 shadow-2xl animate-fadeIn sm:px-8">
            <div className="flex items-start justify-between gap-4 border-b border-taupe-300 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-radiant">Research desk</p>
                <h2 id="research-desk-title" className="mt-1 font-display text-3xl font-semibold text-espresso-900">References for better skin-health access</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-taupe-300 bg-white/70 p-2 text-espresso-700 transition hover:border-amber-radiant hover:text-amber-radiant"
                aria-label="Close research desk"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-espresso-700">
              These external references add context to the product and professional-care experience. They are educational resources, not diagnostic tools.
            </p>

            <div className="mt-6 space-y-4">
              {references.map(({ icon: Icon, eyebrow, title, summary, whyItMatters, href, source, tone }) => (
                <article key={title} className={`rounded-card border p-5 ${tone}`}>
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-amber-radiant">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-amber-radiant">{eyebrow}</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-espresso-900">{title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-espresso-700">{summary}</p>
                  <div className="mt-4 rounded-xl border border-white/80 bg-white/60 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-espresso-400">Why it matters here</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-espresso-700">{whyItMatters}</p>
                  </div>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-espresso-900 transition hover:text-amber-radiant"
                  >
                    Visit {source} <ExternalLink className="h-4 w-4" />
                  </a>
                </article>
              ))}
            </div>

            <p className="mt-6 text-xs leading-relaxed text-espresso-400">
              Links open in a new tab. The drawer keeps the summaries here so visitors can understand the relevance before leaving the platform.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
