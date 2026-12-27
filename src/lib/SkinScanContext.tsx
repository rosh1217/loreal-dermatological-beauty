import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type SkinType = '' | 'normal' | 'dry' | 'oily' | 'combination' | 'sensitive';
export type IrritationLevel = 'none' | 'mild' | 'moderate' | 'severe';
export type ReviewRole = 'none' | 'pharmacist' | 'doctor';

export interface SkinPhoto {
  id: string;
  name: string;
  size: number;
  zone: string;
  previewUrl: string;
}

export interface SkinGuidanceScores {
  hydration: number;
  barrier: number;
  redness: number;
  budgetFit: number;
}

export interface SkinScanData {
  photos: SkinPhoto[];
  skinType: SkinType;
  concerns: string[];
  irritation: IrritationLevel;
  irritationNotes: string;
  sensitivities: string[];
  currentProducts: string;
  budget: number;
  reviewRole: ReviewRole;
  consentHealthInfo: boolean;
  consentPhotos: boolean;
  completedAt: string | null;
  scores: SkinGuidanceScores | null;
  recommendedTier: 'essential' | 'balanced' | 'complete';
  guidanceSummary: string;
  shouldSeekPro: boolean;
}

export const PHOTO_ZONES = [
  'Full face (front)',
  'Left cheek',
  'Right cheek',
  'Forehead / T-zone',
  'Concern close-up',
] as const;

export const SKIN_TYPES: { value: Exclude<SkinType, ''>; label: string; hint: string }[] = [
  { value: 'normal', label: 'Normal', hint: 'Balanced, rarely tight or shiny' },
  { value: 'dry', label: 'Dry', hint: 'Tight, flaky or rough patches' },
  { value: 'oily', label: 'Oily', hint: 'Visible shine through the day' },
  { value: 'combination', label: 'Combination', hint: 'Oily T-zone, drier cheeks' },
  { value: 'sensitive', label: 'Sensitive', hint: 'Flushes, stings or reacts easily' },
];

export const IRRITATION_LEVELS: { value: IrritationLevel; label: string; hint: string }[] = [
  { value: 'none', label: 'None', hint: 'Skin feels calm and comfortable' },
  { value: 'mild', label: 'Mild', hint: 'Occasional tightness or slight redness' },
  { value: 'moderate', label: 'Moderate', hint: 'Noticeable stinging, dryness or flaking' },
  { value: 'severe', label: 'Severe', hint: 'Persistent burning, swelling or painful flare' },
];

const STORAGE_KEY = 'ldb_skin_scan_v1';

const DEFAULT_DATA: SkinScanData = {
  photos: [],
  skinType: '',
  concerns: [],
  irritation: 'none',
  irritationNotes: '',
  sensitivities: [],
  currentProducts: '',
  budget: 60,
  reviewRole: 'none',
  consentHealthInfo: false,
  consentPhotos: false,
  completedAt: null,
  scores: null,
  recommendedTier: 'essential',
  guidanceSummary: '',
  shouldSeekPro: false,
};

export function computeSkinGuidance(input: Pick<SkinScanData, 'skinType' | 'concerns' | 'irritation' | 'sensitivities' | 'budget'>) {
  const baseHydration =
    input.skinType === 'dry' ? 46 :
    input.skinType === 'combination' ? 68 :
    input.skinType === 'sensitive' ? 58 :
    input.skinType === 'oily' ? 78 : 74;

  const irritationPenalty =
    input.irritation === 'severe' ? 36 :
    input.irritation === 'moderate' ? 22 :
    input.irritation === 'mild' ? 10 : 0;

  const hydration = Math.max(20, Math.min(95, baseHydration - (input.concerns.includes('Dryness') ? 16 : 0) - Math.round(irritationPenalty * 0.4)));
  const redness = Math.max(20, Math.min(95, 86 - (input.concerns.includes('Redness / sensitivity') ? 24 : 0) - irritationPenalty));
  const barrier = Math.max(20, Math.min(95, 88 - input.sensitivities.length * 7 - irritationPenalty));
  const budgetFit = Math.max(35, Math.min(98, input.budget >= 120 ? 94 : input.budget >= 60 ? 82 : 70));

  const recommendedTier: 'essential' | 'balanced' | 'complete' =
    input.budget >= 130 && input.irritation !== 'severe'
      ? 'complete'
      : input.budget >= 65
        ? 'balanced'
        : 'essential';

  const shouldSeekPro = input.irritation === 'severe' || input.irritation === 'moderate' || input.sensitivities.length >= 3;

  const focusParts: string[] = [];
  if (input.irritation === 'severe' || input.irritation === 'moderate') {
    focusParts.push('pause strong actives and focus on gentle barrier repair');
  } else if (input.skinType === 'sensitive' || input.sensitivities.length > 0) {
    focusParts.push('keep formulas gentle and check ingredient labels for sensitivities');
  } else if (input.concerns.includes('Acne / blemishes')) {
    focusParts.push('pair a gentle cleanser with targeted blemish care and daily SPF');
  } else if (input.concerns.includes('Dryness')) {
    focusParts.push('prioritise ceramide-rich hydration and a non-stripping cleanser');
  } else {
    focusParts.push('maintain a consistent four-step routine: cleanse, treat, moisturise, protect');
  }

  const guidanceSummary = shouldSeekPro
    ? `Automated guidance (not a diagnosis): Because you reported ${input.irritation} irritation${input.sensitivities.length ? ` and ${input.sensitivities.length} sensitivities` : ''}, consider pausing new actives and requesting a pharmacist or dermatologist review before changing your routine.`
    : `Automated guidance (not a diagnosis): Based on your questionnaire, we suggest you ${focusParts.join(' and ')}. Your Smart Routine has been matched to your €${input.budget}/month budget and avoids your listed sensitivities where possible.`;

  return {
    scores: { hydration, barrier, redness, budgetFit },
    recommendedTier,
    guidanceSummary,
    shouldSeekPro,
  };
}

interface SkinScanContextValue {
  scan: SkinScanData;
  saveScan: (next: SkinScanData) => void;
  clearScan: () => void;
}

const SkinScanContext = createContext<SkinScanContextValue>({
  scan: DEFAULT_DATA,
  saveScan: () => {},
  clearScan: () => {},
});

export function SkinScanProvider({ children }: { children: ReactNode }) {
  const [scan, setScan] = useState<SkinScanData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SkinScanData>;
        return { ...DEFAULT_DATA, ...parsed, photos: Array.isArray(parsed.photos) ? parsed.photos : [] };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DATA;
  });

  useEffect(() => {
    try {
      // Store without giant base64 strings if storage quota is exceeded
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scan));
    } catch {
      try {
        const light = {
          ...scan,
          photos: scan.photos.map((p) => ({ ...p, previewUrl: '' })),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(light));
      } catch {
        // ignore
      }
    }
  }, [scan]);

  const saveScan = (next: SkinScanData) => setScan(next);
  const clearScan = () => {
    setScan(DEFAULT_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <SkinScanContext.Provider value={{ scan, saveScan, clearScan }}>
      {children}
    </SkinScanContext.Provider>
  );
}

export function useSkinScan() {
  return useContext(SkinScanContext);
}
