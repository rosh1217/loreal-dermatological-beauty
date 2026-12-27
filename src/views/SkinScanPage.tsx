import { ChangeEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ImagePlus,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Disclaimer } from '@/components/ui';
import { SENSITIVITIES, SKIN_CONCERNS } from '@/lib/types';
import {
  IRRITATION_LEVELS,
  IrritationLevel,
  PHOTO_ZONES,
  ReviewRole,
  SKIN_TYPES,
  SkinPhoto,
  SkinScanData,
  SkinType,
  computeSkinGuidance,
  useSkinScan,
} from '@/lib/SkinScanContext';

interface SkinScanPageProps {
  onBackHome: () => void;
  onOpenSmartRoutine: () => void;
  onOpenProLoop: () => void;
}

type Step = 0 | 1 | 2 | 3;

const STEPS = [
  { id: 0, label: 'Close-up photos', short: 'Photos' },
  { id: 1, label: 'Skin questionnaire', short: 'Questions' },
  { id: 2, label: 'Review & consent', short: 'Review' },
  { id: 3, label: 'Your guidance', short: 'Results' },
] as const;

const MAX_PHOTOS = 5;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function SkinScanPage({
  onBackHome,
  onOpenSmartRoutine,
  onOpenProLoop,
}: SkinScanPageProps) {
  const { scan, saveScan } = useSkinScan();

  const [step, setStep] = useState<Step>(scan.completedAt ? 3 : 0);
  const [photos, setPhotos] = useState<SkinPhoto[]>(scan.photos);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [skinType, setSkinType] = useState<SkinType>(scan.skinType);
  const [concerns, setConcerns] = useState<string[]>(scan.concerns);
  const [irritation, setIrritation] = useState<IrritationLevel>(scan.irritation);
  const [irritationNotes, setIrritationNotes] = useState<string>(scan.irritationNotes);
  const [sensitivities, setSensitivities] = useState<string[]>(scan.sensitivities);
  const [currentProducts, setCurrentProducts] = useState<string>(scan.currentProducts);
  const [budget, setBudget] = useState<number>(scan.budget || 60);
  const [reviewRole, setReviewRole] = useState<ReviewRole>(scan.reviewRole || 'none');
  const [consentHealthInfo, setConsentHealthInfo] = useState<boolean>(scan.consentHealthInfo);
  const [consentPhotos, setConsentPhotos] = useState<boolean>(scan.consentPhotos);
  const [formError, setFormError] = useState<string | null>(null);

  const previewGuidance = useMemo(
    () => computeSkinGuidance({ skinType, concerns, irritation, sensitivities, budget }),
    [skinType, concerns, irritation, sensitivities, budget],
  );

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setPhotoError(`You can upload up to ${MAX_PHOTOS} close-up photos.`);
      event.target.value = '';
      return;
    }

    const toProcess = files.slice(0, remaining);
    if (files.length > remaining) {
      setPhotoError(`Only the first ${remaining} photo${remaining === 1 ? '' : 's'} added (maximum ${MAX_PHOTOS}).`);
    }

    const added: SkinPhoto[] = [];
    for (let i = 0; i < toProcess.length; i++) {
      const file = toProcess[i];
      if (!file.type.startsWith('image/')) {
        setPhotoError('Please upload image files only (JPG, PNG, WebP).');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setPhotoError(`${file.name} is larger than 10 MB. Please choose a smaller photo.`);
        continue;
      }
      try {
        const previewUrl = await readFileAsDataUrl(file);
        const zoneIndex = (photos.length + added.length) % PHOTO_ZONES.length;
        added.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          size: file.size,
          zone: PHOTO_ZONES[zoneIndex],
          previewUrl,
        });
      } catch {
        setPhotoError(`Could not preview ${file.name}.`);
      }
    }

    if (added.length) {
      setPhotos((prev) => [...prev, ...added]);
    }
    event.target.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setPhotoError(null);
  };

  const updatePhotoZone = (id: string, zone: string) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, zone } : p)));
  };

  const toggleItem = (list: string[], setter: (next: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const goToReview = () => {
    setFormError(null);
    if (!skinType) {
      setFormError('Please select your skin type before reviewing.');
      return;
    }
    if (concerns.length === 0) {
      setFormError('Please choose at least one skin concern.');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitScan = () => {
    setFormError(null);
    if (!consentHealthInfo) {
      setFormError('Please confirm your consent to process your skin questionnaire answers before continuing.');
      return;
    }
    if (reviewRole !== 'none' && photos.length > 0 && !consentPhotos) {
      // Allow submitting review request without photo consent, just clarify photos won't be shared
    }

    const next: SkinScanData = {
      photos,
      skinType,
      concerns,
      irritation,
      irritationNotes,
      sensitivities,
      currentProducts,
      budget,
      reviewRole,
      consentHealthInfo,
      consentPhotos: photos.length > 0 ? consentPhotos : false,
      completedAt: new Date().toISOString(),
      ...previewGuidance,
    };
    saveScan(next);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRoutine = () => {
    saveScan({
      photos,
      skinType,
      concerns,
      irritation,
      irritationNotes,
      sensitivities,
      currentProducts,
      budget,
      reviewRole,
      consentHealthInfo,
      consentPhotos: photos.length > 0 ? consentPhotos : false,
      completedAt: scan.completedAt || new Date().toISOString(),
      ...previewGuidance,
    });
    onOpenSmartRoutine();
  };

  const handleOpenProLoop = () => {
    saveScan({
      photos,
      skinType,
      concerns,
      irritation,
      irritationNotes,
      sensitivities,
      currentProducts,
      budget,
      reviewRole: reviewRole === 'none' ? 'pharmacist' : reviewRole,
      consentHealthInfo,
      consentPhotos: photos.length > 0 ? consentPhotos : false,
      completedAt: scan.completedAt || new Date().toISOString(),
      ...previewGuidance,
    });
    onOpenProLoop();
  };

  return (
    <div className="playful-page min-h-screen animate-fadeIn pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-8 md:px-8 md:pt-12">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-white px-4 py-2 text-xs font-bold text-ink transition hover:bg-lime"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </button>
          <span className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-white px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-cobalt">
            <ScanFace className="h-4 w-4" /> Guidance only · not a diagnosis
          </span>
        </div>

        {/* Title */}
        <div className="mt-8">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt">
            Dedicated Skin Scan
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink md:text-5xl">
            Tell us about your skin before building your routine.
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-relaxed text-ink/65 md:text-base">
            Upload up to five close-up photos, answer a short skin questionnaire, and review everything before
            connecting your answers to your Budget-Smart Routine or requesting a pharmacist or doctor review.
          </p>
        </div>

        {/* Stepper */}
        <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step || (s.id === 3 && scan.completedAt)) {
                    setStep(s.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`flex items-center gap-2.5 rounded-2xl border-[1.5px] border-ink px-4 py-3 text-left transition ${
                  active
                    ? 'bg-cobalt text-white shadow-[4px_4px_0_#18181B]'
                    : done
                      ? 'bg-lime text-ink hover:-translate-y-0.5'
                      : 'bg-white/70 text-ink/55'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    active ? 'bg-white text-cobalt' : done ? 'bg-ink text-lime' : 'bg-ink/10 text-ink/60'
                  }`}
                >
                  {done ? '✓' : s.id + 1}
                </span>
                <span className="truncate text-xs font-bold">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main card */}
        <div className="mt-6 rounded-[24px] border border-soft-border bg-white p-5 shadow-card md:p-8">
          {/* STEP 0: Photos */}
          {step === 0 && (
            <div className="animate-fadeIn">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">
                    Upload up to 5 close-up skin photos
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-ink/65">
                    Photos are optional. Good natural lighting and clear close-ups help you track changes or share
                    context with a professional if you opt in later.
                  </p>
                </div>
                <span className="rounded-full border-[1.5px] border-ink bg-sky/40 px-3.5 py-1.5 font-mono text-xs font-bold text-ink">
                  {photos.length} / {MAX_PHOTOS} uploaded
                </span>
              </div>

              <label
                className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                  photos.length >= MAX_PHOTOS
                    ? 'border-ink/20 bg-playful-cream/60 opacity-60 cursor-not-allowed'
                    : 'border-cobalt bg-sky/15 hover:bg-sky/25'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={photos.length >= MAX_PHOTOS}
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-white text-cobalt">
                  <Camera className="h-6 w-6" />
                </span>
                <p className="mt-3 text-sm font-bold text-ink">
                  {photos.length >= MAX_PHOTOS
                    ? 'Maximum of 5 photos reached'
                    : 'Click to select close-up skin photos'}
                </p>
                <p className="mt-1 text-xs text-ink/60">
                  JPG, PNG, or WebP · max 10 MB each · stays in your browser unless you consent to share
                </p>
              </label>

              {photoError && (
                <p className="mt-4 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {photoError}
                </p>
              )}

              {photos.length > 0 && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-2xl border border-soft-border bg-mist animate-fadeIn hover-lift"
                    >
                      <div className="relative aspect-[4/3] bg-ink/5">
                        {photo.previewUrl ? (
                          <img
                            src={photo.previewUrl}
                            alt={`Skin photo ${idx + 1} - ${photo.zone}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-ink/40">
                            <ImagePlus className="h-8 w-8" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label={`Remove ${photo.name}`}
                          className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink bg-white/95 text-ink transition hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-ink/55">
                          Photo zone
                        </label>
                        <select
                          value={photo.zone}
                          onChange={(e) => updatePhotoZone(photo.id, e.target.value)}
                          className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink outline-none focus:border-cobalt"
                        >
                          {PHOTO_ZONES.map((zone) => (
                            <option key={zone} value={zone}>
                              {zone}
                            </option>
                          ))}
                        </select>
                        <p className="mt-1.5 truncate font-mono text-[10px] text-ink/50">
                          {photo.name} · {(photo.size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink/15 bg-playful-cream p-4 text-xs font-semibold leading-relaxed text-ink/70">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" />
                <p>
                  Privacy note: Your photos stay in your browser by default. We ask for separate explicit consent on
                  the Review step before anything is prepared for a pharmacist or doctor.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-ink/60 underline underline-offset-4 hover:text-ink"
                >
                  Skip photos and answer questions
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-cobalt px-6 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#18181B] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                >
                  Continue to questionnaire <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: Questionnaire */}
          {step === 1 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">Skin questionnaire</h2>
                <p className="mt-2 text-sm text-ink/65">
                  Your answers connect directly to the Budget-Smart Routine and optionally to the Pharmacist &amp;
                  Doctor Loop.
                </p>
              </div>

              {/* Skin type */}
              <div>
                <p className="text-sm font-bold text-ink">
                  1. Skin type <span className="text-cobalt">*</span>
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {SKIN_TYPES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSkinType(option.value)}
                      className={`rounded-2xl border-[1.5px] border-ink p-4 text-left transition ${
                        skinType === option.value
                          ? 'bg-cobalt text-white shadow-[4px_4px_0_#18181B]'
                          : 'bg-playful-cream text-ink hover:bg-lime'
                      }`}
                    >
                      <p className="text-sm font-bold">{option.label}</p>
                      <p className={`mt-1 text-xs ${skinType === option.value ? 'text-white/80' : 'text-ink/60'}`}>
                        {option.hint}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Concerns */}
              <div>
                <p className="text-sm font-bold text-ink">
                  2. Skin concerns <span className="text-cobalt">*</span>
                </p>
                <p className="mt-1 text-xs text-ink/60">Select all that apply.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SKIN_CONCERNS.map((item) => {
                    const active = concerns.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(concerns, setConcerns, item)}
                        className={`rounded-full border-[1.5px] border-ink px-4 py-2 text-xs font-bold transition ${
                          active ? 'bg-ink text-lime' : 'bg-white text-ink hover:bg-sky/40'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Irritation */}
              <div>
                <p className="text-sm font-bold text-ink">3. Current irritation level</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {IRRITATION_LEVELS.map((lvl) => (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setIrritation(lvl.value)}
                      className={`rounded-2xl border-[1.5px] border-ink p-3.5 text-left transition ${
                        irritation === lvl.value
                          ? lvl.value === 'severe'
                            ? 'bg-red-600 text-white shadow-[3px_3px_0_#18181B]'
                            : lvl.value === 'moderate'
                              ? 'bg-amber-400 text-ink shadow-[3px_3px_0_#18181B]'
                              : 'bg-lime text-ink shadow-[3px_3px_0_#18181B]'
                          : 'bg-white text-ink hover:bg-playful-cream'
                      }`}
                    >
                      <p className="text-xs font-bold">{lvl.label}</p>
                      <p
                        className={`mt-1 text-[11px] ${
                          irritation === lvl.value && lvl.value === 'severe' ? 'text-white/85' : 'text-ink/60'
                        }`}
                      >
                        {lvl.hint}
                      </p>
                    </button>
                  ))}
                </div>
                {irritation !== 'none' && (
                  <textarea
                    value={irritationNotes}
                    onChange={(e) => setIrritationNotes(e.target.value)}
                    placeholder="Optional: describe where you notice irritation or when it started…"
                    className="mt-3 min-h-20 w-full rounded-2xl border-[1.5px] border-ink/30 bg-playful-cream px-4 py-3 text-sm text-ink outline-none focus:border-cobalt"
                  />
                )}
              </div>

              {/* Sensitivities */}
              <div>
                <p className="text-sm font-bold text-ink">4. Known ingredient sensitivities</p>
                <p className="mt-1 text-xs text-ink/60">We will flag these inside your Smart Routine.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SENSITIVITIES.map((item) => {
                    const active = sensitivities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(sensitivities, setSensitivities, item)}
                        className={`rounded-full border-[1.5px] border-ink px-4 py-2 text-xs font-bold transition ${
                          active ? 'bg-peach text-ink' : 'bg-white text-ink hover:bg-playful-cream'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Current products */}
              <div>
                <label htmlFor="scan-products" className="block text-sm font-bold text-ink">
                  5. Current products you use
                </label>
                <p className="mt-1 text-xs text-ink/60">Comma-separated (optional). Helps prevent ingredient clashes.</p>
                <input
                  id="scan-products"
                  type="text"
                  value={currentProducts}
                  onChange={(e) => setCurrentProducts(e.target.value)}
                  placeholder="e.g. Foaming cleanser, Vitamin C serum, Retinol cream, SPF 50"
                  className="mt-3 w-full rounded-2xl border-[1.5px] border-ink/30 bg-playful-cream px-4 py-3 text-sm text-ink outline-none focus:border-cobalt"
                />
              </div>

              {/* Monthly budget */}
              <div className="rounded-2xl border-[1.5px] border-ink bg-playful-cream p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="scan-budget" className="text-sm font-bold text-ink">
                    6. Monthly skincare budget
                  </label>
                  <span className="rounded-full border-[1.5px] border-ink bg-lime px-3.5 py-1 font-mono text-sm font-bold text-ink">
                    €{budget} / month
                  </span>
                </div>
                <input
                  id="scan-budget"
                  type="range"
                  min={20}
                  max={300}
                  step={5}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="mt-4 w-full accent-[#2B59FF]"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] font-bold text-ink/50">
                  <span>€20 (Essential)</span>
                  <span>€100 (Balanced)</span>
                  <span>€300 (Complete)</span>
                </div>
              </div>

              {formError && (
                <p className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-white px-5 py-2.5 text-sm font-bold text-ink hover:bg-playful-cream"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to photos
                </button>
                <button
                  type="button"
                  onClick={goToReview}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-cobalt px-6 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#18181B] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                >
                  Review my answers <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Review & Consent */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">
                    Review your submission &amp; consent
                  </h2>
                  <p className="mt-2 text-sm text-ink/65">
                    Double-check your details below before we generate your guidance and link it to your Smart Routine.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase">
                  <ClipboardCheck className="h-3.5 w-3.5" /> Ready to review
                </span>
              </div>

              {/* Photo previews summary */}
              <div className="rounded-2xl border-[1.5px] border-ink/20 bg-playful-cream p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-ink">Close-up photos ({photos.length}/{MAX_PHOTOS})</p>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="text-xs font-bold text-cobalt underline underline-offset-4"
                  >
                    Edit photos
                  </button>
                </div>
                {photos.length === 0 ? (
                  <p className="mt-2 text-xs text-ink/60">No photos uploaded — guidance will use your questionnaire answers only.</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {photos.map((photo) => (
                      <div key={photo.id} className="w-24 overflow-hidden rounded-xl border-[1.5px] border-ink bg-white">
                        <div className="aspect-square bg-ink/5">
                          {photo.previewUrl && (
                            <img src={photo.previewUrl} alt={photo.zone} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <p className="truncate px-1.5 py-1 text-[10px] font-bold text-ink">{photo.zone}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Questionnaire summary */}
              <div className="rounded-2xl border-[1.5px] border-ink/20 bg-playful-cream p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-ink">Your skin questionnaire</p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-cobalt underline underline-offset-4"
                  >
                    Edit answers
                  </button>
                </div>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Skin type</dt>
                    <dd className="mt-1 font-bold capitalize text-ink">{skinType || 'Not specified'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Monthly budget</dt>
                    <dd className="mt-1 font-bold text-ink">€{budget} / month</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Concerns</dt>
                    <dd className="mt-1 font-semibold text-ink">{concerns.join(', ') || 'None selected'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Irritation</dt>
                    <dd className="mt-1 font-semibold capitalize text-ink">
                      {irritation}
                      {irritationNotes ? ` — ${irritationNotes}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Sensitivities</dt>
                    <dd className="mt-1 font-semibold text-ink">{sensitivities.join(', ') || 'None reported'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-bold uppercase text-ink/50">Current products</dt>
                    <dd className="mt-1 font-semibold text-ink">{currentProducts || 'None listed'}</dd>
                  </div>
                </dl>
              </div>

              {/* Optional professional review */}
              <div className="rounded-2xl border-[1.5px] border-ink bg-sky/20 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Stethoscope className="h-4 w-4 text-cobalt" /> Optional: Request a professional review
                </p>
                <p className="mt-1 text-xs text-ink/65">
                  Automated guidance is not a medical diagnosis. You can ask a pharmacist or doctor to review your
                  answers through the Pharmacist &amp; Doctor Loop.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {[
                    { value: 'none' as ReviewRole, label: 'Guidance only for now', hint: 'No human review requested' },
                    { value: 'pharmacist' as ReviewRole, label: 'Pharmacist review', hint: 'Routine & ingredient check' },
                    { value: 'doctor' as ReviewRole, label: 'Doctor / derm review', hint: 'For persistent or severe issues' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setReviewRole(opt.value)}
                      className={`rounded-xl border-[1.5px] border-ink p-3 text-left transition ${
                        reviewRole === opt.value ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-lime'
                      }`}
                    >
                      <span className="block text-xs font-bold">{opt.label}</span>
                      <span className={`block text-[11px] ${reviewRole === opt.value ? 'text-white/75' : 'text-ink/60'}`}>
                        {opt.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Consent checkboxes */}
              <div className="space-y-3 rounded-2xl border-[1.5px] border-ink bg-white p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <ShieldCheck className="h-4 w-4 text-cobalt" /> Explicit consent required
                </p>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-ink/85">
                  <input
                    type="checkbox"
                    checked={consentHealthInfo}
                    onChange={(e) => setConsentHealthInfo(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#2B59FF]"
                  />
                  <span>
                    I consent to my skin questionnaire answers (concerns, irritation, sensitivities, current products,
                    and budget) being used to generate <strong>skincare guidance</strong> and connect to my Smart
                    Routine.{' '}
                    {reviewRole !== 'none' && (
                      <span>
                        I also consent to sharing these questionnaire answers with the requested {reviewRole} if I
                        submit the consultation brief.
                      </span>
                    )}{' '}
                    <strong>(Required)</strong>
                  </span>
                </label>

                {photos.length > 0 && (
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-ink/85">
                    <input
                      type="checkbox"
                      checked={consentPhotos}
                      onChange={(e) => setConsentPhotos(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#2B59FF]"
                    />
                    <span>
                      I explicitly consent to my uploaded close-up photos being included if I choose to share my brief
                      with a pharmacist or doctor. (Optional — leave unchecked to keep photos local in your browser
                      only.)
                    </span>
                  </label>
                )}
              </div>

              {formError && (
                <p className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-white px-5 py-2.5 text-sm font-bold text-ink hover:bg-playful-cream"
                >
                  <ArrowLeft className="h-4 w-4" /> Edit answers
                </button>
                <button
                  type="button"
                  onClick={submitScan}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-cobalt px-7 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#18181B] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                >
                  Confirm &amp; see guidance <Sparkles className="h-4 w-4 text-lime" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Results */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-cobalt">
                    Automated Guidance · Not a Medical Diagnosis
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-bold text-ink">
                    Your skin profile is connected to Smart Routine.
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-lime px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase text-ink">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved locally
                </span>
              </div>

              {previewGuidance.shouldSeekPro && (
                <div className="flex items-start gap-3 rounded-2xl border-[1.5px] border-amber-500 bg-amber-50 p-4 text-sm text-amber-950">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-bold">Professional review recommended</p>
                    <p className="mt-1 text-xs leading-relaxed">
                      Because you reported {irritation} irritation
                      {sensitivities.length >= 3 ? ` and ${sensitivities.length} sensitivities` : ''}, automated
                      guidance suggests pausing strong actives and asking a pharmacist or dermatologist to review your
                      routine.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: 'Hydration comfort', value: previewGuidance.scores.hydration },
                  { label: 'Barrier comfort', value: previewGuidance.scores.barrier },
                  { label: 'Redness / calm', value: previewGuidance.scores.redness },
                  { label: 'Budget fit', value: previewGuidance.scores.budgetFit },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-2xl border-[1.5px] border-ink bg-playful-cream p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] font-bold uppercase text-ink/60">{metric.label}</p>
                      <p className="font-mono text-lg font-bold text-cobalt">{metric.value}</p>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10">
                      <div className="h-full rounded-full bg-cobalt" style={{ width: `${metric.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border-[1.5px] border-ink bg-sky/25 p-5 text-sm font-semibold leading-relaxed text-ink">
                {previewGuidance.guidanceSummary}
              </div>

              <div className="rounded-2xl border border-ink/15 bg-playful-cream p-4 text-xs text-ink/75">
                <p>
                  <strong>Submitted summary:</strong> {skinType || 'unspecified'} skin ·{' '}
                  {concerns.join(', ') || 'no concerns'} · irritation: {irritation} · sensitivities:{' '}
                  {sensitivities.join(', ') || 'none'} · budget: €{budget}/mo · photos uploaded: {photos.length} (
                  {consentPhotos ? 'consent given to share' : 'kept local only'})
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleOpenRoutine}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-cobalt px-6 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#18181B] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                >
                  <Wallet className="h-4 w-4" /> Open my Smart Routine
                </button>
                <button
                  type="button"
                  onClick={handleOpenProLoop}
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-lime px-6 py-3 text-sm font-bold text-ink transition hover:brightness-95"
                >
                  <Stethoscope className="h-4 w-4" />{' '}
                  {reviewRole === 'doctor' ? 'Request doctor review' : 'Request pharmacist / doctor review'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-full border-[1.5px] border-ink bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-playful-cream"
                >
                  Edit answers
                </button>
              </div>

              <Disclaimer className="border-t border-ink/10 pt-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
