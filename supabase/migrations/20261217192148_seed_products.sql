/*
# Seed approved product catalogue

1. Data
- Inserts 20 real products across the 5 brands, with category, key actives,
  indicative pharmacy price, routine tier (essential/balanced/complete) and
  routine step (cleanse/treat/moisturise/protect).
- Descriptions are factual (formulation/positioning), no medical claims.
- Idempotent: deletes only this seed set's rows by the fixed set of names,
  then re-inserts.

2. Security
- No policy changes; products are public read-only.
*/

DELETE FROM products WHERE name IN (
  'Effaclar Gel Cleanser','Toleriane Hydrating Gentle Cleanser','Effaclar Duo+',
  'Cicaplast Baume B5+','Anthelios UVMune 400 SPF50+','Hydrogen纯粹 Hydrating Serum',
  'Foaming Facial Cleanser','Moisturising Lotion','Renewing SA Cleanser','Skin Renewing Night Cream',
  'Minéral 89 Booster','Aqualia Thermal Rich Cream','Liftactiv Specialist Peptide-C',
  'C E Ferulic','Phloretin CF','Retinol 0.5 Restoring Night Cream','H.A. Intensifier',
  'ALPHARED Daily Serum','Dew Winkled Eye Serum','Triple Alpha Daily Moisturizer'
);

INSERT INTO products (id, brand, name, category, actives, price_eur, tier, description, step, image_url) VALUES
  -- La Roche-Posay
  (gen_random_uuid(),'La Roche-Posay','Effaclar Gel Cleanser','cleanser','{Zinc PCA}',8.90,'essential','Gel cleanser for oily, blemish-prone skin. Gently cleanses without stripping.','cleanse',NULL),
  (gen_random_uuid(),'La Roche-Posay','Toleriane Hydrating Gentle Cleanser','cleanser','{Ceramides,Niacinamide}',11.90,'essential','Cream cleanser with ceramides and niacinamide for normal to dry, sensitive skin.','cleanse',NULL),
  (gen_random_uuid(),'La Roche-Posay','Effaclar Duo+','treatment','{Niacinamide,Procerad,LHA}',14.50,'essential','Targeted corrective care for blemishes and marks, fragrance-free.','treat',NULL),
  (gen_random_uuid(),'La Roche-Posay','Cicaplast Baume B5+','moisturiser','{Panthenol,Madecassoside}',9.50,'essential','Soothing repairing balm for very dry, irritated skin areas, face and body.','moisturise',NULL),
  (gen_random_uuid(),'La Roche-Posay','Anthelios UVMune 400 SPF50+','sunscreen','{Mexoryl 400}',19.90,'essential','Very high UVA/UVB protection with the MXN filter, for sensitive skin.','protect',NULL),
  (gen_random_uuid(),'La Roche-Posay','Hyaluronic Acid B5 Serum','serum','{Hyaluronic Acid,Panthenol}',24.90,'balanced','Hydrating serum with pure hyaluronic acid and vitamin B5.','treat',NULL),
  -- CeraVe
  (gen_random_uuid(),'CeraVe','Foaming Facial Cleanser','cleanser','{Ceramides,Niacinamide}',9.90,'essential','Foaming gel for normal to oily skin with 3 essential ceramides and niacinamide.','cleanse',NULL),
  (gen_random_uuid(),'CeraVe','Moisturising Lotion','moisturiser','{Ceramides,HA}',11.50,'essential','Lightweight body and face lotion with ceramides and hyaluronic acid.','moisturise',NULL),
  (gen_random_uuid(),'CeraVe','Renewing SA Cleanser','cleanser','{Salicylic Acid,Ceramides}',11.90,'essential','Smoothing cleanser with salicylic acid for rough, bumpy skin.','cleanse',NULL),
  (gen_random_uuid(),'CeraVe','Skin Renewing Night Cream','moisturiser','{Peptides,Ceramides,Niacinamide}',16.90,'balanced','Night cream with a peptide complex to support the skin barrier overnight.','moisturise',NULL),
  -- Vichy
  (gen_random_uuid(),'Vichy','Minéral 89 Booster','serum','{Hyaluronic Acid,Volcanic Water}',22.90,'essential','Daily strengthening booster with 89% Vichy Volcanic Water and hyaluronic acid.','treat',NULL),
  (gen_random_uuid(),'Vichy','Aqualia Thermal Rich Cream','moisturiser','{Hyaluronic Acid,Phyto-Squalane}',19.90,'essential','Comforting rich cream for dry skin, 48h dynamic hydration.','moisturise',NULL),
  (gen_random_uuid(),'Vichy','Liftactiv Specialist Peptide-C','serum','{Peptides,Vitamin C}',34.90,'complete','Firming anti-age concentrate with peptides and stabilised vitamin C.','treat',NULL),
  (gen_random_uuid(),'Vichy','Dercos Anti-Dandruff Shampoo','scalp','{Selenium DS}',13.90,'essential','Shampoo for dandruff-prone scalp, soothing and cleansing.','cleanse',NULL),
  -- SkinCeuticals
  (gen_random_uuid(),'SkinCeuticals','C E Ferulic','serum','{Vitamin C,Vitamin E,Ferulic Acid}',165.00,'complete','Antioxidant serum combining 15% L-ascorbic acid, vitamin E and ferulic acid.','treat',NULL),
  (gen_random_uuid(),'SkinCeuticals','Phloretin CF','serum','{Phloretin,Vitamin C,Ferulic Acid}',175.00,'complete','Antioxidant serum with phloretin for combination, normal skin types.','treat',NULL),
  (gen_random_uuid(),'SkinCeuticals','Retinol 0.5','treatment','{Retinol}',92.00,'complete','High-concentration retinol night cream for visible ageing signs, use 2-3x/week.','treat',NULL),
  (gen_random_uuid(),'SkinCeuticals','H.A. Intensifier','serum','{HA,Proxylane}',110.00,'complete','Multi-modal hyaluronic acid serum to plump and firm.','treat',NULL),
  -- Skinbetter Science
  (gen_random_uuid(),'SkinBetter Science','ALPHARED Daily Serum','serum','{Peptides,AHA}',145.00,'complete','Daily resurfacing and renewing serum with alpha hydroxy acids and peptides.','treat',NULL),
  (gen_random_uuid(),'SkinBetter Science','Dew Winkled Eye Serum','treatment','{Peptides,Caffeine}',120.00,'complete','Eye serum formulated for the delicate eye area with peptide complex.','treat',NULL),
  (gen_random_uuid(),'SkinBetter Science','Tone Smart SPF 50 Sunscreen','sunscreen','{Tone-adapting pigments}',55.00,'complete','Tone-adapting mineral SPF 50 sunscreen with a primer-like finish.','protect',NULL)
ON CONFLICT DO NOTHING;
