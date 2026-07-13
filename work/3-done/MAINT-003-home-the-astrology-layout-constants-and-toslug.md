---
id: MAINT-003
type: maintenance
status: resolved
created: 2026-07-13
---

# MAINT-003: home the astrology layout constants and toSlug

## Problem

`src/components/astrology/AssociatedPlants.tsx` (renamed from
`AstrologyShared.tsx` in RFCTR-002) exports the `AssociatedPlants` component
plus two layout constants (`SIDEBAR_WIDTH_CLASS`, `TOP_INSET_CLASS`) and a
`toSlug` helper — three unrelated exports riding in a file named for one of
them.

## Goal

Every export in the astrology feature lives in a module named for it.

## Outcome

`AssociatedPlants.tsx` exports only the `AssociatedPlants` component; the
layout constants and `toSlug` have homes whose names describe them; imports
updated; all tests stay green.

## Why it matters

A contributor looking for astrology layout constants or the slug helper cannot
find them under a component's filename; grab-bag modules accrete.

## Discovery notes

The constants are consumed only by `SignList.tsx` and `PlanetList.tsx`;
`toSlug` likewise. Options: a small astrology layout module, or colocating
constants with the shell that owns the layout (`AstrologyShell`). Advisory
only.

## Related work

- RFCTR-002
- MAINT-001 (previously trimmed dead helpers from this same file)
