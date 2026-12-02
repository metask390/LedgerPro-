# BizData Implementation Plan

## Product scope
BizData is a private admin-only installment-management dashboard for a mobile financing business. The first delivery focuses on a polished responsive frontend with persistent browser state for entered records, so the owner can connect Supabase later without redesigning the workflows. There are no seeded/fake records: empty states are shown until the admin creates owners, customers, and deals.

## Project structure
- `client/src/App.tsx`: application shell, theme provider, and route map.
- `client/src/pages/Home.tsx`: dashboard, customers, owner management, customer/deal creation, customer detail with installment tracker, and settings views.
- `client/src/index.css`: BizData visual system, responsive layout, tables, forms, cards, nav, and motion.
- `public/manus-routes.json`: route manifest for the dashboard, customer list, customer creation, owners, settings, and dynamic customer detail pages.
- `server/` and `drizzle/`: kept as the initialized managed backend foundation for a future Supabase or database integration pass.

## Design direction
### Candidate styles
- **Operator's Ledger** (0.07): deep navy shell, soft white workspace, compact financial tables, and emerald approval accents.
- **Midnight Control Room** (0.04): dark-first analytics surface with electric blue highlights and dense data panels.
- **Quiet Finance Studio** (0.06): warm white canvas, ink typography, thin borders, and muted teal actions.

### Chosen style: Operator's Ledger
A restrained financial operations aesthetic inspired by modern treasury and underwriting tools.

- **Core principles:** clarity over decoration; actions stay close to the data; confidence through visible calculations; responsive without losing hierarchy.
- **Color philosophy:** ink navy carries trust and navigation; blue marks active controls; mint/green is reserved for approved money movement; warm canvas tones keep long admin sessions comfortable.
- **Layout paradigm:** a wide top command bar feeds a two-column workspace on desktop, with card clusters and table-led sections; on mobile the same hierarchy becomes a stacked app feed with a persistent bottom command bar.
- **Signature elements:** rounded navy brand mark with a ledger line; pale blue metric cards with a single vertical accent; approval states shown as emerald pills/check icons.
- **Interaction philosophy:** progressive disclosure; primary actions use solid blue; destructive/irreversible actions are absent from the first pass; calculations update immediately beside relevant inputs.
- **Animation:** subtle 160–220ms lift/fade on card and row transitions; no distracting loops; payment approval uses a short success emphasis.
- **Typography:** Inter/system sans for dependable data reading; large numeric stats with tight tracking; labels use compact uppercase metadata styling.
- **Brand essence:** a calm control surface for keeping installment businesses accountable. Personality: precise, dependable, composed.
- **Brand voice:** direct and operational. Examples: “Keep every payment accounted for.” and “Add the next customer when the paperwork is ready.”
- **Wordmark & logo:** the `B` mark is drawn as two stacked ledger bars inside a rounded navy square, paired with the BizData wordmark.
- **Signature brand color:** `#2447E8`, a confident blue that separates BizData from generic banking navy.

## Implementation decisions
- Start with empty owner/customer arrays and persist only records the admin creates in `localStorage` for preview continuity.
- Keep all calculation helpers pure and explicit: total price = actual amount + markup; pending = total price - advance - approved payments; profit per approved installment = installment amount × markup rate; owner share = profit ÷ 4.
- Model payments by customer and year/month key so adding a future year is straightforward.
- Use the existing Wouter dependency for routes and `lucide-react` for icons.
- Leave Supabase wiring out of this pass at the user's request; the UI boundaries are organized so queries/mutations can replace the browser-state helpers later.
