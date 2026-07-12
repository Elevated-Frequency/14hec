---
id: IMPRV-001
type: improvement
status: open
created: 2026-07-12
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

## Related work
- DSGN-001 (work/3-done) — flagged in three migration reports
