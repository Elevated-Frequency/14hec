---
id: MAINT-002
type: maintenance
status: resolved
created: 2026-07-13
---

# MAINT-002: single source for planet optimal activities

## Problem

`getOptimalActivities(planetName)` is duplicated verbatim as a module-local
function in `src/components/astrology/PlanetaryTiming.tsx` (line 22) and
`src/components/astrology/PlanetaryTimingDetail.tsx` (line 25) — the
planet→activities mapping exists twice and can drift.

## Goal

The planet-to-optimal-activities mapping has exactly one definition.

## Outcome

Both planetary-timing views render activities from a single shared source;
editing the mapping in one place changes both views; all tests stay green.

## Why it matters

Duplicate domain data invites silent divergence between the list page and the
detail page.

## Discovery notes

A shared module in `src/components/astrology/` (or `src/lib/astro/`) is the
obvious home; also consider whether the mapping belongs in seed JSON alongside
other planet data. Advisory only.

## Related work

- RFCTR-002 (discovered during its review)
