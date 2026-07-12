---
id: MAINT-001
type: maintenance
status: resolved
created: 2026-07-12
---

# MAINT-001: delete dead AstrologyShared detail helpers

## Problem
After DSGN-001 migrated SignsView/PlanetsView onto the design-system DetailFact/DetailLinkList, the `DetailFact`, `ColorChip`, and `AssociatedPlants` exports in src/components/astrology/AstrologyShared.tsx have zero consumers (only ASTROLOGY_LIST_WIDTH, ASTROLOGY_TOP_INSET, and slug remain in use). The ~15-line "Associated Plants" section markup is also now duplicated between SignsView.tsx and PlanetsView.tsx.

## Goal
AstrologyShared contains only code that is actually shared and alive.

## Outcome
The dead exports are gone (grep for their names returns only their definitions today; afterwards, nothing), and the duplicated Associated Plants section lives in one place — either a small shared component in AstrologyShared or an accepted, noted duplication if extraction isn't worth it.

## Why it matters
Dead exports invite reuse of superseded patterns; the whole point of DSGN-001 was one canonical source for these pieces.

## Related work
- DSGN-001 (work/3-done) — commit 4fdd6e5 flagged the dead code

## Working

- 2026-07-12 — Re-validated: ColorChip/DetailFact/AssociatedPlants had zero consumers post-DSGN-001. Deleted the first two; rebuilt AssociatedPlants on DetailLinkList/Type as the single home for the section and pointed SignsView/PlanetsView at it (existing characterization tests protected the extraction — plant-link assertions stayed green). Full suite 446/446; tsc clean.
