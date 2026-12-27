import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Globe2,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Disclaimer } from '@/components/ui';

const FEATURES = [
  {
    id: 'scale',
    icon: Globe2,
    eyebrow: 'Beauty Tech at scale',
    title: 'Digital services meet real beauty journeys',
    summary: 'L’Oréal reports more than 120 million uses of Beauty Tech services across 66 countries and 31 brands.',
    detail: 'The ambition is to make beauty experiences more tailored and useful by combining digital touchpoints, adapted content and personalised services around the consumer journey.',
    stats: ['120M+ service uses', '66 countries', '31 brands'],
  },
  {
    id: 'people',
    icon: Users,
    eyebrow: 'AI-enabled teams',
    title: 'People remain at the centre of the technology',
    summary: 'The 2025 report describes 8,000 digital, tech and data talents, with 65,000+ employees upskilled on generative AI.',
    detail: 'L’Oréal GPT is described as a secure internal tool used by 60,000+ employees. In this platform concept, AI similarly organises information and drafts guidance while professionals remain responsible for review.',
    stats: ['8,000 tech talents', '65,000+ upskilled', '60,000+ L’Oréal GPT users'],
  },
  {
    id: 'science',
    icon: FlaskConical,
    eyebrow: 'AI and formulation science',
    title: 'AI supports researchers before the laboratory',
    summary: 'L’Oréal R&I and IBM are developing a Formulation Foundation Model trained on more than 1.8 million formulas.',
    detail: 'The model is intended to help researchers explore formulation complexity, optimise performance and accelerate digital-first testing ahead of laboratory work. It supports scientific creativity rather than replacing validation.',
    stats: ['1.8M+ formulas', 'IBM collaboration', 'Researcher-led validation'],
  },
  {
    id: 'derm',
    icon: ShieldCheck,
    eyebrow: 'Dermatological Beauty in practice',
    title: 'Digital tools connected to brand expertise',
    summary: 'The brief names Spotscan+, ScalpConsult Pro and SkinCeuticals’ virtual consultation and routine-builder experiences.',
    detail: 'These examples show how the division connects brand knowledge with digital guidance for acne, scalp care and professional skincare. The experience here keeps the same boundary: guidance can organise information, but it does not diagnose or prescribe.',
    stats: ['Spotscan+', 'ScalpConsult Pro', 'Pro consultations'],
  },
] as const;

type FeatureId = (typeof FEATURES)[number]['id'];

type Message = {
  role: 'assistant' | 'user';
  text: string;
};

const STARTER_PROMPTS = [
  'What is Beauty Tech?',
  'Can this diagnose my skin?',
  'Which brand has scalp technology?',
];

function getReply(question: string): string {
  const normalized = question.toLowerCase();

  if (normalized.includes('diagnos') || normalized.includes('medical') || normalized.includes('prescri')) {
    return 'No. This platform provides skincare guidance only. It does not diagnose conditions, prescribe medication or replace a pharmacist or dermatologist. If a concern is serious or unclear, use the professional review flow.';
  }

  if (normalized.includes('scalp') || normalized.includes('hair')) {
    return 'The supplied brief names Vichy ScalpConsult Pro, an AI scalp service for pharmacists. In this platform, scalp information can be organised for professional review, but the experience does not diagnose scalp conditions.';
  }

  if (normalized.includes('skinbetter') || normalized.includes('skinceuticals') || normalized.includes('procedure')) {
    return 'The brief describes SkinCeuticals 1:1 Pro Virtual Consultation and Advanced Routine Builder experiences for professional skincare and pre/post-procedure protocols. SkinBetter Science is described as working with the aesthetic medical community.';
  }

  if (normalized.includes('spotscan') || normalized.includes('acne') || normalized.includes('la roche')) {
    return 'The brief names La Roche-Posay Spotscan+ as an AI acne-analysis service available in 41+ countries. Here, any concern can be turned into a structured brief for a professional rather than treated as a diagnosis.';
  }

  if (normalized.includes('how') && normalized.includes('ai')) {
    return 'In this concept, AI organises your answers, highlights ingredient combinations and prepares a draft brief. A pharmacist must review and approve a routine before it is sent to you, and a doctor can review higher-risk concerns.';
  }

  if (normalized.includes('beauty tech') || normalized.includes('technology') || normalized.includes('loreal')) {
    return 'Beauty Tech is L’Oréal’s combination of digital services, data and AI-enabled tools across the beauty journey. The 2025 report cites 120M+ service uses across 66 countries and 31 brands.';
  }

  if (normalized.includes('data') || normalized.includes('privacy') || normalized.includes('share')) {
    return 'You choose what to share. Customer consent is requested before profile data or photos are collected, and the professional workspace is designed to show only information shared for review.';
  }

  return 'I can explain Beauty Tech, the named dermatological tools, privacy and professional review. Try one of the suggested questions below, or ask how AI fits into a skincare routine.';
}

function GuidanceChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Hello. I’m the Beauty Tech Guide. I can explain the initiatives and digital services in this concept. I do not diagnose or give medical advice.',
    },
  ]);

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setMessages((current) => [
      ...current,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: getReply(trimmed) },
    ]);
    setInput('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(input);
  };

  return (
    <>
      {open && (
        <section className="fixed bottom-24 right-4 z-50 flex max-h-[min(650px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-taupe-300 bg-cream-50 shadow-2xl sm:right-6" role="dialog" aria-modal="false" aria-labelledby="beauty-tech-guide-title">
          <header className="flex items-start justify-between gap-3 bg-espresso-900 px-5 py-4 text-white">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-light"><Bot className="h-3.5 w-3.5" /> Curated guide</p>
              <h2 id="beauty-tech-guide-title" className="mt-1 font-display text-xl font-semibold">Beauty Tech Guide</h2>
              <p className="mt-1 text-xs text-white/60">Educational answers, not medical advice</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white" aria-label="Close Beauty Tech Guide">
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${message.role === 'user' ? 'rounded-br-sm bg-amber-radiant text-white' : 'rounded-bl-sm bg-taupe-200/70 text-espresso-700'}`}>
                  {message.text}
                </p>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-espresso-400">Try asking</p>
                {STARTER_PROMPTS.map((prompt) => (
                  <button key={prompt} type="button" onClick={() => ask(prompt)} className="block w-full rounded-xl border border-taupe-300 bg-white/70 px-3 py-2 text-left text-xs font-semibold text-espresso-700 transition hover:border-amber-radiant hover:text-amber-radiant">
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={submit} className="border-t border-taupe-300 bg-white/70 p-3">
            <div className="flex items-center gap-2 rounded-xl border border-taupe-300 bg-white px-3 py-1.5 focus-within:border-amber-radiant">
              <input value={input} onChange={(event) => setInput(event.target.value)} className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-espresso-900 outline-none placeholder:text-espresso-400/60" placeholder="Ask about Beauty Tech…" aria-label="Ask the Beauty Tech Guide" />
              <button type="submit" className="rounded-lg bg-espresso-900 p-2 text-white transition hover:bg-espresso-700 disabled:opacity-40" disabled={!input.trim()} aria-label="Send question">
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-espresso-400">This guide uses curated product and report information. It is not connected to a live medical AI.</p>
          </form>
        </section>
      )}

      <button type="button" onClick={() => setOpen((value) => !value)} className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-espresso-900 px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:bg-espresso-700 sm:right-6" aria-expanded={open} aria-controls="beauty-tech-guide-title">
        {open ? <X className="h-4 w-4" /> : <MessageCircle className="h-4 w-4 text-gold-light" />}
        {open ? 'Close guide' : 'Ask Beauty Tech Guide'}
      </button>
    </>
  );
}

export default function BeautyTechStudio() {
  const [activeFeature, setActiveFeature] = useState<FeatureId>('scale');
  const selected = FEATURES.find((feature) => feature.id === activeFeature) ?? FEATURES[0];
  const SelectedIcon = selected.icon;

  return (
    <>
      <section id="beauty-tech" className="mt-14 scroll-mt-24 rounded-card border border-taupe-300 bg-cream-50/70 p-6 shadow-card md:p-8">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-radiant"><Cpu className="h-4 w-4" /> Beauty Tech acceleration</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-espresso-900 md:text-4xl">Where data, AI and human expertise meet.</h2>
          <p className="mt-4 text-sm leading-relaxed text-espresso-700 md:text-base">
            L’Oréal’s Beauty Tech strategy combines digital services, beauty data and AI-enabled teams to make beauty journeys more tailored. In Dermatological Beauty, that ambition is paired with consent, safety boundaries and professional review.
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.5fr]">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {FEATURES.map(({ id, icon: Icon, eyebrow, title }) => (
              <button key={id} type="button" onClick={() => setActiveFeature(id)} className={`rounded-2xl border p-4 text-left transition-all ${activeFeature === id ? 'border-amber-radiant bg-amber-radiant text-white shadow-glow' : 'border-taupe-300 bg-white/70 text-espresso-900 hover:border-amber-radiant/60'}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${activeFeature === id ? 'bg-white/20' : 'bg-amber-radiant/10 text-amber-radiant'}`}><Icon className="h-4.5 w-4.5" /></span>
                <p className={`mt-3 text-[10px] font-bold uppercase tracking-[0.14em] ${activeFeature === id ? 'text-white/70' : 'text-amber-radiant'}`}>{eyebrow}</p>
                <p className="mt-1 text-sm font-bold leading-snug">{title}</p>
              </button>
            ))}
          </div>

          <article className="rounded-2xl bg-espresso-900 p-6 text-white md:p-8" aria-live="polite">
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/20 text-gold-light"><SelectedIcon className="h-6 w-6" /></span>
              <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light">{selected.eyebrow}</span>
            </div>
            <h3 className="mt-6 font-display text-2xl font-semibold md:text-3xl">{selected.title}</h3>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-white/85">{selected.summary}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/60">{selected.detail}</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-3">
              {selected.stats.map((stat) => (
                <div key={stat} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <CheckCircle2 className="h-4 w-4 text-gold-light" />
                  <p className="mt-2 text-xs font-semibold text-white/80">{stat}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/55">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
              <span>Source context: the supplied Brandstorm brief and L’Oréal’s 2025 Beauty Tech report. This section explains initiatives; it does not make clinical claims.</span>
            </div>
          </article>
        </div>
        <Disclaimer className="mt-6" />
      </section>
      <GuidanceChatbot />
    </>
  );
}
