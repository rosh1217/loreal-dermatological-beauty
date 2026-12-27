import { useState, FormEvent } from 'react';
import { Stethoscope, User as UserIcon, ShieldCheck, ArrowRight, Mail, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { Field, inputClass, Chip, Disclaimer } from '@/components/ui';
import {
  AGE_RANGES,
  COUNTRIES,
  SKIN_CONCERNS,
  SCALP_CONCERNS,
  SENSITIVITIES,
  Profile,
} from '@/lib/types';

type Tab = 'customer' | 'professional';
type Mode = 'signin' | 'signup';

export default function Auth({ onDone }: { onDone: (v: 'customer' | 'professional') => void }) {
  const { refreshProfile } = useAuth();
  const [tab, setTab] = useState<Tab>('customer');
  const [mode, setMode] = useState<Mode>('signup');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // customer fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [skin, setSkin] = useState<string[]>([]);
  const [scalp, setScalp] = useState<string[]>([]);
  const [currentProducts, setCurrentProducts] = useState('');
  const [sensitivities, setSensitivities] = useState<string[]>([]);
  const [consentData, setConsentData] = useState(false);
  const [consentPhotos, setConsentPhotos] = useState(false);
  const [consentShare, setConsentShare] = useState(false);

  // professional fields
  const [proRole, setProRole] = useState<'pharmacist' | 'doctor'>('pharmacist');
  const [licenseId, setLicenseId] = useState('');
  const [proName, setProName] = useState('');

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };

  const upsertProfile = async (userId: string, accountType: 'customer' | 'professional') => {
    const row = {
      user_id: userId,
      account_type: accountType,
      email,
      ...(accountType === 'customer'
        ? {
            full_name: fullName,
            age_range: ageRange,
            country,
            city,
            phone,
            skin_concerns: skin,
            scalp_concerns: scalp,
            current_products: currentProducts ? currentProducts.split(',').map((s) => s.trim()).filter(Boolean) : [],
            sensitivities,
            consent_data: consentData,
            consent_photos: consentPhotos,
            consent_share: consentShare,
          }
        : { full_name: proName || email, professional_role: proRole, license_id: licenseId }),
    };
    const { error: err } = await supabase.from('profiles').insert(row);
    if (err && err.code !== '23505') throw err;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        if (data.user) {
          await upsertProfile(data.user.id, tab);
          await refreshProfile();
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        await refreshProfile();
      }
      onDone(tab);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16 animate-fadeIn">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-semibold md:text-5xl">Join the platform</h1>
        <p className="mt-3 text-espresso-400">Choose how you want to use L'Oréal Dermatological Beauty.</p>
      </div>

      {/* portal choice */}
      <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
        <button
          onClick={() => setTab('customer')}
          className={`glass-card p-6 text-left transition-all duration-300 ${
            tab === 'customer' ? 'ring-2 ring-amber-radiant shadow-cardHover' : 'hover:shadow-cardHover'
          }`}
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              tab === 'customer' ? 'bg-amber-radiant text-white' : 'bg-taupe-200 text-espresso-700'
            }`}
          >
            <UserIcon className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold">Customer</h3>
          <p className="mt-1 text-sm text-espresso-400">
            Build routines, scan your shelf for ingredient collisions, and connect with a pharmacist.
          </p>
        </button>

        <button
          onClick={() => setTab('professional')}
          className={`p-6 text-left rounded-card border transition-all duration-300 ${
            tab === 'professional'
              ? 'bg-espresso-900 border-gold/50 shadow-cardHover ring-2 ring-gold'
              : 'bg-espresso-900/90 border-transparent hover:shadow-cardHover'
          }`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/20 text-gold-light">
            <Stethoscope className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-white">Healthcare Professional</h3>
          <p className="mt-1 text-sm text-white/60">
            Pharmacist or doctor — review customer routines, flag risks and approve briefs in your workspace.
          </p>
        </button>
      </div>

      <div className="mx-auto mt-6 max-w-4xl">
        {tab === 'customer' ? (
          <form onSubmit={submit} className="glass-card p-6 md:p-10">
            <div className="mb-6 flex gap-2">
              {(['signup', 'signin'] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                    mode === m ? 'bg-espresso-900 text-white' : 'bg-taupe-200/70 text-espresso-700 hover:bg-taupe-200'
                  }`}
                >
                  {m === 'signup' ? 'Create account' : 'Sign in'}
                </button>
              ))}
            </div>

            {mode === 'signup' && (
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Full name">
                  <input className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Camille Laurent" />
                </Field>
                <Field label="Phone (optional)">
                  <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+33 6 12 34 56 78" />
                </Field>
                <Field label="Age range">
                  <select className={inputClass} value={ageRange} onChange={(e) => setAgeRange(e.target.value)} required>
                    <option value="">Select…</option>
                    {AGE_RANGES.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Country">
                  <select className={inputClass} value={country} onChange={(e) => setCountry(e.target.value)} required>
                    <option value="">Select…</option>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="City">
                  <input className={inputClass} value={city} onChange={(e) => setCity(e.target.value)} required placeholder="Paris" />
                </Field>
                <Field label="Current products" hint="Comma-separated, e.g. Cleanser, SPF 50, Retinol cream">
                  <input className={inputClass} value={currentProducts} onChange={(e) => setCurrentProducts(e.target.value)} />
                </Field>

                <div className="md:col-span-2 grid gap-4 md:grid-cols-3">
                  <Field label="Skin concerns">
                    <div className="flex flex-wrap gap-2">
                      {SKIN_CONCERNS.map((c) => (
                        <Chip key={c} active={skin.includes(c)} onClick={() => toggle(skin, setSkin, c)}>
                          {c}
                        </Chip>
                      ))}
                    </div>
                  </Field>
                  <Field label="Scalp concerns">
                    <div className="flex flex-wrap gap-2">
                      {SCALP_CONCERNS.map((c) => (
                        <Chip key={c} active={scalp.includes(c)} onClick={() => toggle(scalp, setScalp, c)}>
                          {c}
                        </Chip>
                      ))}
                    </div>
                  </Field>
                  <Field label="Known sensitivities">
                    <div className="flex flex-wrap gap-2">
                      {SENSITIVITIES.map((c) => (
                        <Chip key={c} active={sensitivities.includes(c)} onClick={() => toggle(sensitivities, setSensitivities, c)}>
                          {c}
                        </Chip>
                      ))}
                    </div>
                  </Field>
                </div>

                <div className="md:col-span-2 space-y-3 rounded-xl border border-taupe-300 bg-white/60 p-5">
                  <p className="text-sm font-bold">Consent & privacy</p>
                  <label className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" checked={consentData} onChange={(e) => setConsentData(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E67E22]" required />
                    I consent to my profile data being stored to personalise my routine. (Required)
                  </label>
                  <label className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" checked={consentPhotos} onChange={(e) => setConsentPhotos(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E67E22]" />
                    I may later choose to share a photo with a professional. (Optional, asked again per share)
                  </label>
                  <label className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" checked={consentShare} onChange={(e) => setConsentShare(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E67E22]" />
                    I consent to my brief being shared with a pharmacist or doctor when I request it. (Optional)
                  </label>
                </div>
              </div>
            )}

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Email">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
                  <input type="email" className={`${inputClass} pl-10`} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
                </div>
              </Field>
              <Field label="Password" hint={mode === 'signup' ? 'At least 6 characters.' : undefined}>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-400" />
                  <input type="password" className={`${inputClass} pl-10`} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" />
                </div>
              </Field>
            </div>

            {error && <p className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso-900 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-espresso-700 disabled:opacity-50"
            >
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create my account' : 'Sign in'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        ) : (
          <form onSubmit={submit} className="rounded-card border border-gold/30 bg-espresso-900 p-6 text-white md:p-10">
            <div className="flex items-center gap-2 text-gold-light">
              <ShieldCheck className="h-5 w-5" />
              <p className="text-sm font-bold uppercase tracking-[0.16em]">Professional access</p>
            </div>
            <p className="mt-2 text-sm text-white/60">
              For pharmacists and doctors. You will see only the information each customer has consented to share.
            </p>

            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-white/80">Your role</p>
              <div className="flex gap-2">
                {(['pharmacist', 'doctor'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setProRole(r)}
                    className={`rounded-full border px-5 py-2 text-sm font-semibold capitalize transition ${
                      proRole === r ? 'border-gold bg-gold text-espresso-900' : 'border-white/20 text-white/70 hover:border-gold/50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Name">
                <input className={`${inputClass} bg-white/10 border-white/20 text-white placeholder:text-white/40`} value={proName} onChange={(e) => setProName(e.target.value)} placeholder="Dr. Amara Diallo" />
              </Field>
              <Field label="License ID">
                <input className={`${inputClass} bg-white/10 border-white/20 text-white placeholder:text-white/40`} value={licenseId} onChange={(e) => setLicenseId(e.target.value)} required placeholder="FR-PH-00214" />
              </Field>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Email">
                <input type="email" className={`${inputClass} bg-white/10 border-white/20 text-white placeholder:text-white/40`} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="dr.diallo@pharmacy.fr" />
              </Field>
              <Field label="Password">
                <input type="password" className={`${inputClass} bg-white/10 border-white/20 text-white placeholder:text-white/40`} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" />
              </Field>
            </div>

            {error && <p className="mt-4 rounded-xl bg-red-900/40 border border-red-500/40 px-4 py-3 text-sm text-red-200">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-6 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-espresso-900 transition hover:brightness-110 disabled:opacity-50"
            >
              {busy ? 'Verifying…' : 'Enter workspace'}
            </button>
          </form>
        )}
      </div>
      <Disclaimer className="mx-auto mt-8 max-w-4xl text-center" />
    </div>
  );
}
