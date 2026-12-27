import { ChangeEvent, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, ImagePlus, ScanFace, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Disclaimer } from '@/components/ui';

interface SkinScores {
  hydration: number;
  redness: number;
  texture: number;
  barrier: number;
}

interface SkinScanModalProps {
  open: boolean;
  onClose: () => void;
  onComplete: (scores: SkinScores) => void;
}

const QUESTIONS = [
  {
    id: 'hydration',
    title: 'How does your skin feel by midday?',
    options: [
      ['Comfortable and balanced', 88],
      ['A little tight after cleansing', 58],
      ['Dry or flaky in patches', 34],
    ],
  },
  {
    id: 'redness',
    title: 'How often do you notice visible redness?',
    options: [
      ['Rarely', 88],
      ['Sometimes, especially with weather changes', 62],
      ['Often or after many products', 38],
    ],
  },
  {
    id: 'texture',
    title: 'What best describes your current texture?',
    options: [
      ['Smooth with occasional congestion', 84],
      ['Uneven around my T-zone', 62],
      ['Bumpy, rough or frequently changing', 42],
    ],
  },
  {
    id: 'barrier',
    title: 'How does your skin react to new products?',
    options: [
      ['Usually adapts well', 86],
      ['I need to introduce products slowly', 64],
      ['It can sting, flush or feel stripped', 40],
    ],
  },
] as const;

type QuestionId = (typeof QUESTIONS)[number]['id'];
type Answers = Partial<Record<QuestionId, number>>;

function scoreAnswers(answers: Answers): SkinScores {
  const values = QUESTIONS.map((question) => answers[question.id] ?? 60);
  return {
    hydration: values[0],
    redness: values[1],
    texture: values[2],
    barrier: values[3],
  };
}

export default function SkinScanModal({ open, onClose, onComplete }: SkinScanModalProps) {
  const [mode, setMode] = useState<'intro' | 'quiz' | 'results'>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [photoName, setPhotoName] = useState<string | null>(null);
  const scores = useMemo(() => scoreAnswers(answers), [answers]);

  if (!open) return null;

  const question = QUESTIONS[questionIndex];
  const chooseAnswer = (value: number) => {
    const nextAnswers = { ...answers, [question.id]: value };
    setAnswers(nextAnswers);
    if (questionIndex === QUESTIONS.length - 1) {
      setMode('results');
      onComplete(scoreAnswers(nextAnswers));
    } else {
      setQuestionIndex((current) => current + 1);
    }
  };

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setPhotoName(file.name);
  };

  const restart = () => {
    setMode('intro');
    setQuestionIndex(0);
    setAnswers({});
    setPhotoName(null);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="scan-title">
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[24px] border-[1.5px] border-ink bg-playful-cream shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-ink/10 px-5 py-5 md:px-8">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt"><ScanFace className="h-4 w-4" /> Skin scan / 30 seconds</p>
            <h2 id="scan-title" className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Meet your skin where it is.</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border-[1.5px] border-ink/20 p-2 text-ink transition hover:bg-ink hover:text-white" aria-label="Close skin scan">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-6 md:px-8 md:py-8">
          {mode === 'intro' && (
            <div className="grid gap-6 md:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="text-lg font-semibold leading-relaxed text-ink">A friendly starting point for your routine. Take a quick selfie or use our four-question fallback — no diagnosis, no judgement.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="group cursor-pointer rounded-2xl border-[1.5px] border-ink bg-white p-4 transition hover:-translate-y-0.5 hover:bg-sky">
                    <input type="file" accept="image/*" onChange={upload} className="sr-only" />
                    <Camera className="h-6 w-6 text-cobalt" />
                    <p className="mt-3 text-sm font-bold">Upload a selfie</p>
                    <p className="mt-1 text-xs text-ink/60">For this prototype, your image stays in your browser.</p>
                  </label>
                  <button type="button" onClick={() => setMode('quiz')} className="group rounded-2xl border-[1.5px] border-ink bg-lime p-4 text-left transition hover:-translate-y-0.5">
                    <Sparkles className="h-6 w-6 text-ink" />
                    <p className="mt-3 text-sm font-bold">Take the quick quiz</p>
                    <p className="mt-1 text-xs text-ink/70">Four questions, one useful starting point.</p>
                  </button>
                </div>
                {photoName && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                    <ImagePlus className="h-4 w-4" /> {photoName} ready. Add the quick quiz to complete your profile.
                  </div>
                )}
                <button type="button" onClick={() => setMode('quiz')} className="mt-5 inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-3 text-sm font-bold text-white transition hover:brightness-110">
                  Continue with quick quiz <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="texture-grid flex flex-col justify-between rounded-2xl border-[1.5px] border-ink bg-peach p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">Clinical-ish, friendly</span>
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="my-8 text-center">
                  <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[1.5px] border-ink bg-white/60">
                    <ScanFace className="h-16 w-16 text-cobalt" />
                  </div>
                  <p className="mt-5 font-display text-2xl font-bold">Your skin, your context.</p>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-ink/70">We use the scan to organise a conversation. A pharmacist or dermatologist remains the right person for a diagnosis.</p>
              </div>
            </div>
          )}

          {mode === 'quiz' && (
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-cobalt">Question {questionIndex + 1} / {QUESTIONS.length}</p>
                <div className="h-2 w-32 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-cobalt transition-all" style={{ width: `${((questionIndex + 1) / QUESTIONS.length) * 100}%` }} /></div>
              </div>
              <h3 className="mt-8 max-w-lg font-display text-3xl font-bold leading-tight text-ink">{question.title}</h3>
              <div className="mt-6 grid gap-3">
                {question.options.map(([label, value]) => (
                  <button key={label} type="button" onClick={() => chooseAnswer(value)} className="group flex items-center justify-between rounded-2xl border-[1.5px] border-ink bg-white px-5 py-4 text-left text-sm font-bold transition hover:-translate-y-0.5 hover:bg-lime">
                    {label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setQuestionIndex((current) => Math.max(0, current - 1))} disabled={questionIndex === 0} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink/60 transition hover:text-ink disabled:opacity-30"><ArrowLeft className="h-4 w-4" /> Previous</button>
            </div>
          )}

          {mode === 'results' && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-cobalt">Your starting radar</p>
                  <h3 className="mt-2 font-display text-3xl font-bold text-ink">A routine map, not a diagnosis.</h3>
                </div>
                <span className="rounded-full border-[1.5px] border-ink bg-lime px-3 py-1.5 font-mono text-[10px] font-bold uppercase">Profile saved locally</span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {Object.entries(scores).map(([label, value]) => (
                  <div key={label} className="rounded-2xl border-[1.5px] border-ink bg-white p-4">
                    <div className="flex items-center justify-between gap-2"><p className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink/60">{label}</p><p className="font-mono text-lg font-bold text-cobalt">{value}</p></div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-cobalt" style={{ width: `${value}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl border-[1.5px] border-ink bg-sky/60 p-4 text-sm font-semibold leading-relaxed text-ink">
                Your next best move: keep the routine simple, prioritise barrier support and use SPF every morning. Open the shelf builder to turn this starting point into a routine you can review with a professional.
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-3 text-sm font-bold text-white transition hover:brightness-110">Build my shelf <ArrowRight className="h-4 w-4" /></button>
                <button type="button" onClick={restart} className="rounded-full border-[1.5px] border-ink px-5 py-3 text-sm font-bold text-ink transition hover:bg-ink hover:text-white">Retake scan</button>
              </div>
              <Disclaimer className="mt-5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
