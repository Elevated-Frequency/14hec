---
id: IMPRV-001
type: improvement
status: resolved
created: 2026-07-12
resolved: 2026-07-12
---

# IMPRV-001: neutral badge role for uncolored chips

## Problem
During the DSGN-001 migrations, four independent surfaces needed an earth-neutral chip and none of Badge's semantic roles fit, so each kept a local Tailwind token span with a code comment: zodiac modality (SignsView.tsx and NatalChartResults.tsx), plant strength secondary/tertiary (HMBSDomainDetail.tsx), seasonal theme pills (SeasonalDetail.tsx), and preparation absorption speed (PreparationDetail.tsx AbsorptionBadge).

## Goal
One canonical way to render a chip whose meaning is "label", not a colored semantic role.

## Outcome
Badge (or a sibling atom) offers a neutral treatment; the four local spans use it; the design-system catalog documents when neutral is correct versus picking a semantic role.

## Why it matters
Recurring local workarounds are how a third vocabulary creeps in; four sites in one ticket is the threshold where a pattern has earned promotion (charter: one-off treatments graduate only through intentional review — this is that review's trigger).

## Discovery notes
(advisory) The recurring styles cluster around `bg-earth-800/40 text-earth-300 ring-earth-600/20`. Absorption speed may want a small ordinal scale (fast/moderate/slow) rather than pure neutral — decide during design, not here.

## Working

Design review outcome (2026-07-12):
- `neutral` role added to Badge (`bg-earth-800/50 text-earth-300
  ring-earth-600/20`) with `Badge.Neutral`, plus `muted` (`Badge.Muted`) as its
  receded companion for the de-emphasized tail of an ordinal scale.
- Absorption speed got its own ordinal role per the discovery note:
  `absorption-fast / -moderate / -slow`. The free-text data values are bucketed
  by a shared `absorptionVariant()` in `preparations/AbsorptionBadge.tsx` —
  which also absorbed a fifth duplicate found in PreparationList.tsx.
- Sites migrated: SignsView modality, NatalChartResults modality, SeasonalDetail
  (element fallback, sign fallback, theme pills), HMBSDomainDetail StrengthBadge
  (secondary → neutral, tertiary → muted), PreparationDetail + PreparationList
  AbsorptionBadge.
- Deliberate visual unifications: seasonal theme pills earth-800/40 → /50; HMBS
  secondary earth-700/30 → neutral's earth-800/50; the list's 10px chip size
  moves to the standard badge size.
- Amendment (human review): the list's Very Fast / Fast two-tier green was
  initially collapsed into one absorption-fast — restored as a proper
  `absorption-very-fast` role (brighter green) so the lungs-vs-sublingual
  ordinal detail survives.
- Catalog documents Neutral (with the "earned fallback" rule) and Absorption;
  README Rule #7 lists both roles.

Resolution: `grep bg-earth-800/50|bg-earth-700/30|…` returns no feature-component
chips; 487 tests green.

## Related work
- DSGN-001 (work/3-done) — flagged in three migration reports
