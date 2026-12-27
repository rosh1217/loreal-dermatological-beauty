export type AccountType = 'customer' | 'professional';
export type ProfessionalRole = 'pharmacist' | 'doctor';

export interface Profile {
  id: string;
  user_id: string | null;
  account_type: AccountType;
  full_name: string | null;
  email: string | null;
  age_range: string | null;
  country: string | null;
  city: string | null;
  phone: string | null;
  skin_concerns: string[];
  scalp_concerns: string[];
  current_products: string[];
  sensitivities: string[];
  professional_role: ProfessionalRole | null;
  license_id: string | null;
  consent_data: boolean;
  consent_photos: boolean;
  consent_share: boolean;
  created_at: string;
}

export type SharePhotoChoice = 'none' | 'questionnaire' | 'questionnaire_photo';

export interface Consultation {
  id: string;
  customer_id: string | null;
  customer_name: string;
  concern: string;
  current_products: string[];
  sensitivities: string[];
  budget: number | null;
  planned_procedure: string | null;
  share_photo: SharePhotoChoice;
  ai_draft: string | null;
  professional_id: string | null;
  professional_name: string | null;
  professional_role: ProfessionalRole | null;
  status: 'awaiting_review' | 'approved' | 'edited_approved' | 'referred_to_doctor' | 'doctor_reviewed' | 'declined';
  approval_note: string | null;
  doctor_review_note: string | null;
  needs_doctor: boolean;
  follow_up_date: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: string;
  actives: string[];
  price_eur: number;
  tier: 'essential' | 'balanced' | 'complete';
  description: string;
  step: string;
  image_url: string | null;
}

export const BRANDS = [
  {
    name: 'La Roche-Posay',
    tagline: 'Life-changing skincare, prescribed by dermatologists',
    founded: '1975',
    description:
      'Dermocosmetic care built around sensitive-skin expertise, with Anthelios sun protection and Spotscan+ digital acne analysis named in the brief.',
    focus: 'Sensitive skin, sun protection and blemish-prone skin',
    beautyTech: 'Spotscan+ AI acne analysis',
    accent: 'from-sky-100 to-cream-50',
  },
  {
    name: 'CeraVe',
    tagline: 'Therapeutic skincare for all',
    founded: '2005',
    description:
      'Developed with dermatologists around three essential ceramides, CeraVe brings barrier-focused skincare to an accessible audience.',
    focus: 'Essential ceramides and everyday barrier care',
    beautyTech: 'Medutainment education',
    accent: 'from-teal-50 to-cream-50',
  },
  {
    name: 'Vichy Laboratoires',
    tagline: 'Health comes also through the skin',
    founded: '1931',
    description:
      'French skincare and haircare combining Vichy Volcanic Water with active ingredients, including the Dercos scalp-care range.',
    focus: 'Skin longevity, skincare, nutricosmetics and scalp care',
    beautyTech: 'ScalpConsult Pro for pharmacists',
    accent: 'from-amber-50 to-cream-50',
  },
  {
    name: 'SkinCeuticals',
    tagline: 'Advanced professional skincare',
    founded: '1994',
    description:
      'Medical-aesthetic skincare designed to complement professional procedures, with antioxidant, corrective and post-procedure routines.',
    focus: 'Antioxidants, corrective care and procedure support',
    beautyTech: '1:1 Pro Virtual Consultation and Advanced Routine Builder',
    accent: 'from-rose-50 to-cream-50',
  },
  {
    name: 'SkinBetter Science',
    tagline: 'Skin health is wealth',
    founded: '2016',
    description:
      'Biotech-based, research-driven skincare created with the aesthetic medical community and known for streamlined high-performance routines.',
    focus: 'Biotech-led retinoid and aesthetic skincare',
    beautyTech: 'Clinical-study-led professional skincare',
    accent: 'from-orange-50 to-cream-50',
  },
] as const;

export const SKIN_CONCERNS = [
  'Acne / blemishes',
  'Dryness',
  'Redness / sensitivity',
  'Ageing / wrinkles',
  'Dark spots',
  'Oily skin',
  'Dull skin',
  'Enlarged pores',
];

export const SCALP_CONCERNS = ['Dandruff', 'Itchy scalp', 'Oily roots', 'Hair thinning', 'Dry scalp'];

export const SENSITIVITIES = ['Fragrance', 'Retinoids', 'Salicylic acid', 'Essential oils', 'Alcohol denat', 'Sulfates'];

export const AGE_RANGES = ['Under 18', '18-24', '25-34', '35-44', '45-54', '55-64', '65+'];

export const COUNTRIES = [
  'France', 'Germany', 'Spain', 'Italy', 'United Kingdom', 'Ireland',
  'Netherlands', 'Belgium', 'Portugal', 'United States', 'Canada', 'Other',
];
