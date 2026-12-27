import { useState, useEffect, FormEvent } from 'react';
import {
  Share2, Sparkles, CheckCircle2, Clock, AlertTriangle,
  UserCheck, CalendarCheck, FileText,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useSkinScan } from '@/lib/SkinScanContext';
import { Field, inputClass, Chip, Badge, Disclaimer } from '@/components/ui';
import { Consultation, SENSITIVITIES, SharePhotoChoice } from '@/lib/types';

const photoOptions: { value: SharePhotoChoice; label: string; hint: string }[] = [
  { value: 'none', label: 'No photo', hint: 'Questionnaire only' },
  { value: 'questionnaire', label: 'Questionnaire only', hint: 'No photo shared' },
  { value: 'questionnaire_photo', label: 'Questionnaire + photo', hint: 'Photo shared with the professional' },
];

function statusBadge(status: Consultation['status']) {
  switch (status) {
    case 'awaiting_review':
      return <Badge tone="amber"><Clock className="h-3.5 w-3.5" /> Awaiting pharmacist review</Badge>;
    case 'approved':
      return <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> Approved</Badge>;
    case 'edited_approved':
      return <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> Approved with edits</Badge>;
    case 'referred_to_doctor':
      return <Badge tone="red"><AlertTriangle className="h-3.5 w-3.5" /> Referred to doctor</Badge>;
    case 'doctor_reviewed':
      return <Badge tone="green"><UserCheck className="h-3.5 w-3.5" /> Doctor-reviewed</Badge>;
    default:
      return <Badge tone="neutral">{status}</Badge>;
  }
}

export default function ProLoop({ onOpenScan }: { onOpenScan?: () => void }) {
  const { user, profile } = useAuth();
  const { scan } = useSkinScan();
  const hasScan = Boolean(scan.completedAt);

  const defaultConcern = hasScan
    ? `Skin type: ${scan.skinType || 'unspecified'}. Concerns: ${scan.concerns.join(', ') || 'none listed'}. Irritation: ${scan.irritation}${scan.irritationNotes ? ` (${scan.irritationNotes})` : ''}.`
    : '';

  const [concern, setConcern] = useState(defaultConcern);
  const [currentProducts, setCurrentProducts] = useState(hasScan ? scan.currentProducts : '');
  const [sensitivities, setSensitivities] = useState<string[]>(hasScan ? scan.sensitivities : []);
  const [budget, setBudget] = useState<number>(hasScan ? scan.budget : 60);
  const [procedure, setProcedure] = useState('');
  const [sharePhoto, setSharePhoto] = useState<SharePhotoChoice>(
    hasScan && scan.photos.length > 0 && scan.consentPhotos ? 'questionnaire_photo' : hasScan ? 'questionnaire' : 'none',
  );
  const [consentShare, setConsentShare] = useState<boolean>(hasScan ? scan.consentHealthInfo : false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consultation, setConsultation] = useState<Consultation | null>(null);

  const loadExisting = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('consultations')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) setConsultation(data as Consultation);
  };

  useEffect(() => {
    loadExisting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!consentShare) {
      setError('Please confirm your consent before sharing your health information or photos with a professional.');
      return;
    }
    setBusy(true);
    const products = currentProducts.split(',').map((s) => s.trim()).filter(Boolean);
    const draft = `AI draft brief — organised from your answers (guidance only, not a diagnosis):
• Main concern: ${concern}
• Current products: ${products.length ? products.join(', ') : 'none listed'}
• Known sensitivities: ${sensitivities.length ? sensitivities.join(', ') : 'none reported'}
• Monthly budget: about €${budget}
• Photo sharing: ${sharePhoto === 'questionnaire_photo' ? `consented (${scan.photos.length} photo${scan.photos.length === 1 ? '' : 's'} attached in local preview)` : 'not shared'}
${procedure ? `• Planned procedure: ${procedure} — extra care recommended around procedures.` : ''}
Suggested next step: a pharmacist to review product choices, check for ingredient conflicts, and approve a routine.`;

    const row = {
      customer_id: user?.id ?? null,
      customer_name: profile?.full_name || 'Guest customer',
      concern,
      current_products: products,
      sensitivities,
      budget,
      planned_procedure: procedure || null,
      share_photo: sharePhoto,
      ai_draft: draft,
      needs_doctor:
        procedure.toLowerCase().includes('laser') ||
        procedure.toLowerCase().includes('peel') ||
        scan.reviewRole === 'doctor' ||
        scan.irritation === 'severe',
      follow_up_date: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10),
    };

    if (!user) {
      setBusy(false);
      setConsultation({
        id: `local-${Date.now()}`,
        ...row,
        professional_id: null,
        professional_name: null,
        professional_role: null,
        status: 'awaiting_review',
        approval_note: null,
        doctor_review_note: null,
        created_at: new Date().toISOString(),
        reviewed_at: null,
      } as Consultation);
      setSent(true);
      setError('Saved as a local preview. Sign in with a customer account to send this brief to the live Supabase consultation queue.');
      return;
    }

    const { data, error: err } = await supabase
      .from('consultations')
      .insert(row)
      .select()
      .maybeSingle();
    setBusy(false);
    if (err) {
      setError('Could not send your brief to Supabase. Please check your connection or sign in again.');
      return;
    }
    setConsultation(data as Consultation);
    setSent(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* form */}
      <form onSubmit={submit} className="glass-card p-6 md:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-radiant/15 text-amber-radiant">
            <Share2 className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold">Pharmacist & Doctor Loop</h3>
            <p className="text-sm text-espresso-400">Share your situation — a pharmacist reviews before anything is sent back to you.</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {hasScan && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-radiant/40 bg-amber-50/70 px-4 py-3 text-xs text-espresso-700">
              <span>
                <strong>Pre-filled from your Skin Scan</strong> ({scan.photos.length} photo{scan.photos.length === 1 ? '' : 's'} attached locally).
              </span>
              {onOpenScan && (
                <button type="button" onClick={onOpenScan} className="font-bold text-amber-radiant underline">
                  Edit scan
                </button>
              )}
            </div>
          )}
          <Field label="What is your main skin or scalp concern?">
            <textarea
              className={`${inputClass} min-h-24`}
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              required
              placeholder="e.g. Redness on my cheeks and dryness since winter started…"
            />
          </Field>
          <Field label="Current products" hint="Comma-separated">
            <input className={inputClass} value={currentProducts} onChange={(e) => setCurrentProducts(e.target.value)} placeholder="Gentle cleanser, SPF 50, night cream" />
          </Field>
          <Field label="Known sensitivities">
            <div className="flex flex-wrap gap-2">
              {SENSITIVITIES.map((s) => (
                <Chip
                  key={s}
                  active={sensitivities.includes(s)}
                  onClick={() => setSensitivities(sensitivities.includes(s) ? sensitivities.filter((x) => x !== s) : [...sensitivities, s])}
                >
                  {s}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label={`Monthly budget — about €${budget}`}>
            <input
              type="range" min={20} max={300} step={5}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[#E67E22]"
            />
          </Field>
          <Field label="Planned skin procedure (optional)" hint="Laser, peel, surgery — helps the professional adapt your routine">
            <input className={inputClass} value={procedure} onChange={(e) => setProcedure(e.target.value)} placeholder="e.g. Chemical peel in March" />
          </Field>

          <div>
            <p className="mb-2 text-sm font-semibold text-espresso-700">Photo sharing</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {photoOptions.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setSharePhoto(o.value)}
                  className={`rounded-xl border p-3 text-left transition ${
                    sharePhoto === o.value
                      ? 'border-amber-radiant bg-amber-radiant/10'
                      : 'border-taupe-300 bg-white/70 hover:border-amber-radiant/50'
                  }`}
                >
                  <span className="block text-xs font-bold">{o.label}</span>
                  <span className="block text-[11px] text-espresso-400">{o.hint}</span>
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-taupe-300 bg-white/70 p-4 text-xs leading-relaxed text-espresso-700">
            <input
              type="checkbox"
              checked={consentShare}
              onChange={(e) => setConsentShare(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#E67E22]"
            />
            <span>
              I explicitly consent to sharing my questionnaire answers
              {sharePhoto === 'questionnaire_photo' ? ' and selected photos' : ''} with a pharmacist or doctor for
              routine review. Automated drafts are guidance only, not a diagnosis.
            </span>
          </label>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso-900 px-7 py-3 text-sm font-semibold text-white transition hover:bg-espresso-700 disabled:opacity-50"
        >
          {busy ? 'Preparing…' : 'Send to pharmacy review'}
          <Sparkles className="h-4 w-4 text-gold-light" />
        </button>
        <Disclaimer className="mt-4" />
      </form>

      {/* status panel */}
      <div className="space-y-4">
        <div className="glass-card p-6 md:p-8">
          <h3 className="font-display text-xl font-semibold">How your brief travels</h3>
          <ol className="mt-4 space-y-3">
            {[
              ['You submit the brief', 'Your answers are organised automatically.', true],
              ['AI prepares a draft', 'The draft is a summary to help the pharmacist — clearly labelled, never a diagnosis.', true],
              ['Pharmacist reviews', 'They approve, edit, or refer you to a doctor. Nothing is sent to you before this.', false],
              ['You receive your routine', sent && consultation?.status === 'approved' ? 'Approved — see your saved routine below.' : 'Waiting for approval…', false],
            ].map(([title, text, done], i) => (
              <li key={i} className="flex gap-3">
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done ? 'bg-amber-radiant text-white' : 'bg-taupe-200 text-espresso-700'
                }`}>
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-bold">{title as string}</p>
                  <p className="text-sm text-espresso-400">{text as string}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {consultation && (
          <div className="glass-card p-6 md:p-8 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-semibold">Your brief</h3>
              {statusBadge(consultation.status)}
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl bg-taupe-200/60 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-espresso-400">
                  <FileText className="h-3.5 w-3.5" /> AI-assisted draft (not a diagnosis)
                </p>
                <p className="mt-2 whitespace-pre-line leading-relaxed">{consultation.ai_draft}</p>
              </div>
              {consultation.approval_note && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                    Pharmacist note — {consultation.professional_name || 'Reviewed'} ({consultation.professional_role})
                  </p>
                  <p className="mt-1.5">{consultation.approval_note}</p>
                </div>
              )}
              {consultation.doctor_review_note && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-800">Doctor review</p>
                  <p className="mt-1.5">{consultation.doctor_review_note}</p>
                </div>
              )}
              {consultation.follow_up_date && (
                <p className="flex items-center gap-2 text-espresso-400">
                  <CalendarCheck className="h-4 w-4 text-amber-radiant" />
                  Follow-up check-in planned for {new Date(consultation.follow_up_date).toLocaleDateString()} (about 2 weeks).
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
