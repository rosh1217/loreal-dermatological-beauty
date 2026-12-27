/*
Curated ingredient combination rules used by the Collision Radar.
Each rule is an educational interaction note, not a medical instruction.
*/

export interface IngredientRule {
  id: string;
  a: string;
  b: string;
  level: 'green' | 'amber' | 'red';
  title: string;
  advice: string;
}

export const INGREDIENT_RULES: IngredientRule[] = [
  {
    id: 'retinol-vitc',
    a: 'Retinol',
    b: 'Vitamin C',
    level: 'amber',
    title: 'Retinol + Vitamin C',
    advice: 'Both are well-tolerated but can be irritating together. Use vitamin C in the morning and retinol in the evening.',
  },
  {
    id: 'retinol-aha',
    a: 'Retinol',
    b: 'AHA',
    level: 'red',
    title: 'Retinol + AHAs',
    advice: 'High risk of irritation when layered. Alternate evenings, or pause one while using the other.',
  },
  {
    id: 'retinol-bha',
    a: 'Retinol',
    b: 'Salicylic Acid',
    level: 'red',
    title: 'Retinol + Salicylic Acid',
    advice: 'Combining can over-dry and sensitise the skin. Separate into AM/PM or different days of the week.',
  },
  {
    id: 'retinol-benzoyl',
    a: 'Retinol',
    b: 'Benzoyl Peroxide',
    level: 'red',
    title: 'Retinol + Benzoyl Peroxide',
    advice: 'Benzoyl peroxide can oxidise retinoids. Avoid layering; ask a professional about prescription-compatible routines.',
  },
  {
    id: 'aha-bha',
    a: 'AHA',
    b: 'Salicylic Acid',
    level: 'amber',
    title: 'AHAs + Salicylic Acid',
    advice: 'Both are exfoliating acids. Reduce frequency (2-3x per week) and monitor for dryness or tingling.',
  },
  {
    id: 'aha-vitc',
    a: 'AHA',
    b: 'Vitamin C',
    level: 'amber',
    title: 'AHAs + Vitamin C',
    advice: 'Low pH products can destabilise some vitamin C derivatives. Apply vitamin C first, or split AM/PM.',
  },
  {
    id: 'vitc-niacinamide',
    a: 'Vitamin C',
    b: 'Niacinamide',
    level: 'green',
    title: 'Vitamin C + Niacinamide',
    advice: 'Compatible in modern formulations and commonly used together. Apply vitamin C first if layering.',
  },
  {
    id: 'ha-all',
    a: 'Hyaluronic Acid',
    b: 'Retinol',
    level: 'green',
    title: 'Hyaluronic Acid + actives',
    advice: 'Hydrating layers like hyaluronic acid pair well with actives and can buffer dryness.',
  },
  {
    id: 'ceramide-all',
    a: 'Ceramides',
    b: 'Retinol',
    level: 'green',
    title: 'Ceramides + actives',
    advice: 'Barrier-supporting ceramides complement retinol and acids by limiting moisture loss.',
  },
  {
    id: 'niacinamide-acids',
    a: 'Niacinamide',
    b: 'AHA',
    level: 'green',
    title: 'Niacinamide + exfoliating acids',
    advice: 'Generally compatible; niacinamide can help balance the skin while using exfoliating acids.',
  },
  {
    id: 'peptides-acids',
    a: 'Peptides',
    b: 'AHA',
    level: 'amber',
    title: 'Peptides + strong acids',
    advice: 'Strongly acidic environments can reduce peptide efficacy. Keep peptides for PM or use at opposite ends of the routine.',
  },
  {
    id: 'bpo-salic',
    a: 'Benzoyl Peroxide',
    b: 'Salicylic Acid',
    level: 'amber',
    title: 'Benzoyl Peroxide + Salicylic Acid',
    advice: 'Doubling anti-blemish actives increases dryness. Use one at a time and moisturise well.',
  },
];

const ALIAS: Record<string, string> = {
  retinol: 'Retinol',
  retinoids: 'Retinol',
  'retinaldehyde': 'Retinol',
  'vitamin c': 'Vitamin C',
  'l-ascorbic acid': 'Vitamin C',
  ascorbic: 'Vitamin C',
  aha: 'AHA',
  'glycolic acid': 'AHA',
  'lactic acid': 'AHA',
  'alpha hydroxy': 'AHA',
  bha: 'Salicylic Acid',
  'salicylic acid': 'Salicylic Acid',
  'benzoyl peroxide': 'Benzoyl Peroxide',
  niacinamide: 'Niacinamide',
  'hyaluronic acid': 'Hyaluronic Acid',
  ha: 'Hyaluronic Acid',
  ceramides: 'Ceramides',
  ceramide: 'Ceramides',
  peptides: 'Peptides',
  peptide: 'Peptides',
};

export function canonical(name: string): string {
  const k = name.toLowerCase().trim();
  return ALIAS[k] ?? name.trim();
}

export interface Collision {
  productA: string;
  productB: string;
  level: 'green' | 'amber' | 'red';
  title: string;
  advice: string;
}

/** Evaluate every pair of shelf products against the curated rules. */
export function evaluateShelf(shelf: { name: string; actives: string[] }[]): Collision[] {
  const out: Collision[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < shelf.length; i++) {
    for (let j = i + 1; j < shelf.length; j++) {
      const A = shelf[i];
      const B = shelf[j];
      for (const rule of INGREDIENT_RULES) {
        const aActive = A.actives.map(canonical);
        const bActive = B.actives.map(canonical);
        const hasA = aActive.includes(rule.a) || A.actives.includes(rule.a);
        const hasB = bActive.includes(rule.b) || B.actives.includes(rule.b);
        const hasSwap =
          (aActive.includes(rule.b) || A.actives.includes(rule.b)) &&
          (bActive.includes(rule.a) || B.actives.includes(rule.a));
        if ((hasA && hasB) || hasSwap) {
          const key = `${rule.id}-${A.name}-${B.name}`;
          if (!seen.has(key)) {
            seen.add(key);
            out.push({
              productA: A.name,
              productB: B.name,
              level: rule.level,
              title: rule.title,
              advice: rule.advice,
            });
          }
        }
      }
    }
  }
  return out;
}
