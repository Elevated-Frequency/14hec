---
id: RFCTR-001
type: refactor
status: open
created: 2026-07-12
---

# RFCTR-001: journal and collections detail modes onto detail family

## Problem
DSGN-001 established the design-system detail-view family and migrated all 14 browse-feature detail views, but the two CRUD features still hand-roll their detail/view modes: journal/JournalView.tsx (view mode: `card p-8` wrapper, inline-styled prompt callout, `divider-gradient`, mood/metadata row) and collections/CollectionsView.tsx (detail mode: inline-styled gradient header card, hand-rolled plant rows and empty state). Their form modes also use the global `input-field`/`select-field` classes, which are outside the design system.

## Goal
The Journal and Collections view/detail modes read through the same canonical detail components as every other detail surface.

## Outcome
JournalView's view mode and CollectionsView's detail mode render via the detail family (DetailSection/EmptyState/Skeleton, Badge where semantic, GlassPanelHeader or equivalent for the collection header) with no global surface classes or inline style objects in those regions; edit/new form modes are explicitly out of scope (a form-layout pattern is "bespoke for now" per the design-system layout rules).

## Why it matters
These are the last detail surfaces off the canonical family; leaving them hand-rolled reintroduces the drift DSGN-001 removed and keeps three loading/empty patterns alive in CRUD land.

## Discovery notes
(advisory)
- Collection header gradients are user-chosen data (COLOR_OPTIONS) — data-driven values belong in props designed for them (GlassPanelHeader gradient), mirroring how HMBS/Seasonal pass config gradients.
- The delete-confirmation flows and icon/color pickers are value-adding CRUD interactions — keep behavior, restyle chrome only.
- Characterization tests first, per the DSGN-001 pattern (see PlantDetail.test.tsx).

## Related work
- DSGN-001 (work/3-done) — established the family; commits 34bfbfb…4fdd6e5
