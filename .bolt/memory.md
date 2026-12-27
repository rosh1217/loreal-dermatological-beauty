# Project memory

## Product intent & audience

- Multi-view web app for L'Oréal Dermatological Beauty: skincare/scalp exploration, routine building, and pharmacist/doctor-connected care.
- Two audiences: consumers (diagnostics, routines, budget tools, product browsing) and healthcare professionals with a separate review workspace.
- Built with Vite + React, Tailwind, lucide-react icons, `@/` path alias; Supabase for data (schema + seeded catalogue).
- Core flows: dual-portal auth → homepage with 5 brand cards → customer dashboard (Pharmacist & Doctor Loop, Ingredient Collision Radar, Budget-Smart Routine, filterable product library) → professional workspace with approve/edit/refer controls.
- Safety framing throughout: AI organizes/drafts only; a pharmacist must approve routines; tools are skincare guidance, not medical diagnosis; serious/unclear results refer to professionals.
- Homepage now includes a dedicated **Beauty Tech Acceleration** section: interactive feature highlights covering AI-enabled teams, digital services, formulation science, and dermatological tools (Spotscan+, ScalpConsult Pro) — copy anchored in the client-supplied brand PDF, no invented claims.
- A floating **Beauty Tech Guide chatbot** on the homepage answers curated questions (AI initiatives, brand services, privacy, professional review, diagnostic boundaries) from approved educational content; transparently not a live medical AI and gives no diagnoses.

## Brand personality & voice

- Warm, science-led, trustworthy, prestige-clinical; editorial but accessible.
- Factual brand copy only; brand facts sourced from the supplied PDF (founding dates, focus areas, Beauty Tech services, references like skinobservatory.org).

## Visual design & UX direction

- "Glowing Warm" theme: warm ivory background (#FDF8F3) with radial golden-hour peach ambient glows (#F5A623→#FAD7A0).
- Frosted sunlit-cream glassmorphism cards (#FFFDFB), 1px warm taupe borders (#EFE6DD), 20px rounded corners.
- Text/buttons: deep espresso (#241B15); highlights: amber (#E67E22), terracotta (#B85042). Professional portal: dark espresso with gold accents (#C5A059).
- Typography: Playfair Display (headings) + Plus Jakarta Sans (data, percentages, UI controls).
- Interactions: tab transitions, brand filter pills, budget slider with live total, AM/PM routine tabs, animated radar scan, filterable product grid.
- Beauty Tech section uses interactive feature highlights consistent with the theme (hover/expand-style reveal of AI initiative details).
- Chatbot is a floating widget styled to the theme; transparent labeling of its curated-answer nature.
- Drawer pattern for secondary content (Research Desk): closes via button, overlay, Escape; responsive; external links open in new tabs with per-reference summaries.
- Collision map colors: green (compatible), amber (adjust timing/frequency), red (avoid/pause/refer).
- Responsive mobile/desktop; accessible contrast; clear consent/privacy steps.

## Decisions, constraints & rationale

- Supabase schema with seeded approved catalogue (21 products, €9–€175) and 12 curated ingredient rules — no AI-invented recommendations; catalogue wired to homepage + dashboard.
- Auth: customer profile collects name, age range, country/city, contact, concerns, current products, sensitivities — explicit consent before collecting/sharing data or photos. Professionals sign in with License ID and pick role; authentication references secure storage only.
- Professional workspace shows only consented information; AI-assisted content labeled with the approving professional named.
- Budget tiers: Essential / Balanced / Complete with optional monthly budget; products labeled "Must have" / "Nice to have" with "Why this?" explanations.
- Re-scan triggers: product added, scheduled date reached, or reaction reported. Saved routine includes prices and ~2-week follow-up.
- Photo sharing opt-in: none / questionnaire only / questionnaire + photo.
- Chatbot intentionally uses curated Q&A content rather than generative responses, to honor the "no medical claims, AI organizes only" constraint while adding conversational Beauty Tech discovery.
- Research Desk promoted into a dedicated homepage drawer with summaries and rationale per external reference.
- Named products from the brief (e.g., Anthelios, Dercos) highlighted in brand copy.
- Build and TypeScript checks pass; sample data used for prototype.

## Open questions & assumptions

- Supabase auth wired but backend behavior (persistence, professional queue updates) partly simulated — verify end-to-end flow.
- Product list/rule set may need clinical review before real deployment.
- No real photo upload/scan yet — shelf scanning simulated/manual.
- Localization (currency €, English copy) not parameterized.
- Research Desk links externally; deeper in-app content inside the drawer remains open.
- Chatbot scope: currently a fixed curated knowledge set — whether it should connect to live data (catalogue, routines) or richer NLP later is unresolved.