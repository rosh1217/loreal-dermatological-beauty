import { useEffect, useState } from 'react';
import {
  Stethoscope, Inbox, Flag, FileText, CheckCircle2, Pencil, Send, UserPlus, ClipboardList, Sparkles,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { Badge, inputClass, Disclaimer } from '@/components/ui';
import { Consultation } from '@/lib/types';

export default function ProfessionalWorkspace() {
  const { profile } = useAuth();
  const [queue, setQueue] = useState<Consultation[]>([]);
  const [selected, setSelected] = useState<Consultation | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('consultations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setQueue((data as Consultation[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const choose = (c: Consultation) => {
    setSelected(c);
    setNote(c.approval_note ?? '');
  };

  const act = async (action: 'approve' | 'edit' | 'refer' | 'doctor_review') => {
    if (!selected) return;
    setBusy(true);
    const patch: Partial<Consultation> = {
      professional_name: profile?.full_name || 'Demo pharmacist',
      professional_role: profile?.professional_role || 'pharmacist',
      reviewed_at: new Date().toISOString(),
    };
    if (action === 'approve') { patch.status = 'approved'; patch.approval_note = note || 'Routine approved as drafted.'; }
    if (action === 'edit') { patch.status = 'edited_approved'; patch.approval_note = note || 'Routine approved with edits.'; }
    if (action === 'refer') {
      patch.status = 'referred_to_doctor';
      patch.needs_doctor = true;
      patch.approval_note = note || 'Referred for doctor review.';
    }
    if (action === 'doctor_review') {
      patch.status = 'doctor_reviewed';
      patch.doctor_review_note = note || 'Doctor reviewed — routine suitable.';
    }
    const { error } = await supabase.from('consultations').update(patch).eq('id', selected.id);
    setBusy(false);
    if (!error) {
      await load();
      setSelected({ ...selected, ...patch } as Consultation);
    }
  };

  const flagCount = (c: Consultation) => c.sensitivities.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14 animate-fadeIn">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">
            <Stethoscope className="h-4 w-4" /> Professional workspace
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold md:text-5xl">Consultation queue</h1>
        </div>
        <Badge tone="gold">
          {profile?.professional_role === 'doctor' ? 'Doctor' : 'Pharmacist'} · {profile?.license_id || 'Demo access'}
        </Badge>
      </header>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* queue */}
        <div className="glass-card h-fit p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <Inbox className="h-5 w-5 text-amber-radiant" /> Queue
            <span className="ml-auto rounded-full bg-taupe-200 px-3 py-0.5 text-xs font-bold">{queue.length}</span>
          </h2>
          {loading && <p className="mt-4 text-sm text-espresso-400">Loading…</p>}
          <div className="mt-4 space-y-3">
            {queue.map((c) => (
              <button
                key={c.id}
                onClick={() => choose(c)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selected?.id === c.id
                    ? 'border-amber-radiant bg-amber-radiant/10'
                    : 'border-taupe-300 bg-white/70 hover:border-amber-radiant/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{c.customer_name}</p>
                  <span className="text-xs text-espresso-400">
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-espresso-400">{c.concern}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone={c.status === 'awaiting_review' ? 'amber' : c.status === 'approved' || c.status === 'edited_approved' || c.status === 'doctor_reviewed' ? 'green' : 'red'}>
                    {c.status.replace(/_/g, ' ')}
                  </Badge>
                  {flagCount(c) > 0 && (
                    <Badge tone="red"><Flag className="h-3 w-3" /> {flagCount(c)} flag{flagCount(c) > 1 ? 's' : ''}</Badge>
                  )}
                </div>
              </button>
            ))}
            {!loading && queue.length === 0 && (
              <p className="text-sm text-espresso-400">No consultations in the queue yet.</p>
            )}
          </div>
        </div>

        {/* detail */}
        <div className="space-y-4">
          {!selected && (
            <div className="glass-card flex h-64 items-center justify-center p-8 text-center">
              <p className="text-sm text-espresso-400">Select a consultation from the queue to review the brief.</p>
            </div>
          )}

          {selected && (
            <>
              <div className="glass-card p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="font-display text-2xl font-semibold">Customer brief — {selected.customer_name}</h2>
                  <Badge tone="neutral">Only consented information is shown</Badge>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-taupe-300 bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-espresso-400">Concern</p>
                    <p className="mt-1.5 text-sm leading-relaxed">{selected.concern}</p>
                  </div>
                  <div className="rounded-xl border border-taupe-300 bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-espresso-400">Current products</p>
                    <p className="mt-1.5 text-sm">{selected.current_products.join(', ') || 'None listed'}</p>
                  </div>
                  <div className="rounded-xl border border-taupe-300 bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-espresso-400">Sensitivity flags</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {selected.sensitivities.length ? selected.sensitivities.map((s) => <Badge key={s} tone="red">{s}</Badge>) : <p className="text-sm">None reported</p>}
                    </div>
                  </div>
                  <div className="rounded-xl border border-taupe-300 bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-espresso-400">Context</p>
                    <p className="mt-1.5 text-sm">Budget ≈ €{selected.budget} · Photo sharing: {selected.share_photo.replace(/_/g, ' ')}</p>
                    {selected.planned_procedure && <p className="mt-1 text-sm text-amber-800">Planned procedure: {selected.planned_procedure}</p>}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-gold/40 bg-gold/10 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#8a6d2f]">
                    <Sparkles className="h-3.5 w-3.5" /> AI-assisted draft — review before approving
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{selected.ai_draft}</p>
                </div>
              </div>

              <div className="glass-card p-6 md:p-8">
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                  <ClipboardList className="h-5 w-5 text-amber-radiant" /> Routine review
                </h3>
                <textarea
                  className={`${inputClass} mt-4 min-h-28`}
                  placeholder="Your professional note to the customer…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => act('approve')}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </button>
                  <button
                    onClick={() => act('edit')}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-amber-radiant px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:opacity-50"
                  >
                    <Pencil className="h-4 w-4" /> Approve with edits
                  </button>
                  <button
                    onClick={() => act('refer')}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
                  >
                    <UserPlus className="h-4 w-4" /> Refer to doctor
                  </button>
                  {profile?.professional_role === 'doctor' && (
                    <button
                      onClick={() => act('doctor_review')}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-espresso-700 disabled:opacity-50"
                    >
                      <FileText className="h-4 w-4" /> Add doctor review
                    </button>
                  )}
                </div>
                {selected.status !== 'awaiting_review' && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
                    <Send className="h-4 w-4" /> Sent back to the customer — they will see your name attached to this decision.
                  </p>
                )}
                <Disclaimer className="mt-4" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
