---
id: ARCH-001
type: architecture
status: resolved
created: 2026-07-12
resolved: 2026-07-12
---

# ARCH-001: canonical async resource state model for loading/empty/error

## Problem
Async view data has no shared state model. DSGN-001 unified the visuals (Skeleton, EmptyState) but each surface still hand-encodes the control flow with ad-hoc state shapes: `T | null | undefined` sentinels in five detail views plus DoctrineDetail; `T | null` two-states in SignDetailView (SignsView.tsx:107), PlanetDetailView (PlanetsView.tsx:94), and EntheogenicPlantDetail.tsx:17; `T[] | undefined` in PlanetaryTimingDetail.tsx:53; and `results + pending + hasSearched` boolean pairs in NatalInput.tsx/CrossReference.tsx. Fourteen feature files re-derive which non-happy state to render. The failure state is unrepresentable in every one of these shapes — a rejected api promise leaves the loading skeleton up forever — and the ErrorState primitive committed to by design-system Rule #10 has never been built.

## Goal
One canonical way to model and render an async resource's lifecycle (idle → loading → loaded / missing / failed) that views declare rather than re-implement.

## Outcome
Every detail and results surface presents loading, missing/empty, and failure through the shared mechanism, observable as: (1) a simulated api failure on any detail route shows a retry-capable error state instead of a permanent skeleton; (2) sentinel branching no longer appears in feature components — grepping for `| null | undefined>(undefined)` and pending/hasSearched pairs returns no feature-component hits; (3) ErrorState is documented in the /design-system catalog alongside Skeleton and EmptyState.

## Why it matters
Fourteen call sites re-decide the same branching and every new feature re-decides it again; the missing failure leg is a real user-facing defect (endless skeleton, no recovery); Rule #10 explicitly commits to declared loading/empty/error states and is currently unmet on the error leg.

## Discovery notes
(advisory)

The lifecycle every surface actually implements:

```mermaid
stateDiagram-v2
    [*] --> idle: mount (form surfaces)
    [*] --> loading: mount (detail routes)
    idle --> loading: submit
    loading --> loaded: resolves with data
    loading --> missing: resolves null / empty
    loading --> failed: rejects
    failed --> loading: retry
    loaded --> loading: route param changes
```

How the pieces could relate (functional core / imperative shell — the state transitions are a pure, node-testable discriminated union; only the boundary renders):

```mermaid
flowchart LR
    api["api.ts query"] --> core["pure resource reducer (discriminated union)"]
    core --> boundary{"resource state"}
    boundary -->|loading| sk["Skeleton"]
    boundary -->|missing| es["EmptyState"]
    boundary -->|failed| err["ErrorState (new, Rule #10)"]
    boundary -->|loaded| view["feature children"]
    boundary -->|idle| idle["EmptyState (awaiting input)"]
```

- The model must admit idle — Natal/CrossRef have a pre-submit state detail routes don't.
- missing covers both not-found (detail) and zero-results (query surfaces); whether those deserve distinct states is a design decision for the maker.
- Scope caution: list views (CatalogEmpty/ListDetailEmpty) carry URL-filter semantics — leave them out of the first pass rather than forcing one abstraction over both.
- If the work turns out to be mechanical extraction with no real modeling decisions, route it back down to a refactor ticket instead.

## Working

Re-validated 2026-07-12: all fourteen call sites still hand-encode the lifecycle —
`T | null | undefined` in PlantDetail:30, AilmentDetail:32, WellnessDetail:20,
BodySystemsDetail:103, PreparationDetail:35, DoctrineDetail:84; `T | null` in
SignsView:107, PlanetsView:94, EntheogenicPlantDetail:17 (+ a `notFound` bool);
`Plant[] | undefined` in PlanetaryTimingDetail:53; `results + pending + hasSearched`
in NatalInput/NatalChartResults and CrossReference/CrossReferenceResults. No
ErrorState exists anywhere; a rejected promise leaves the skeleton up forever.

Design decisions:
- Pure core `Resource<T>` discriminated union — `idle | loading | loaded | missing |
  failed` — with constructors and `settle()` (nullish resolve → missing) in
  `design-system/utils/resource.ts`. Status names follow the web vocabulary already
  established by `useGeolocation`'s `GeoState`.
- `missing` is first-class and means "the query resolved to nothing" (not-found).
  Zero-results on query surfaces stays a `loaded` concern rendered by the view —
  the two have different copy and different semantics, so they are not merged.
- Two thin hooks in `design-system/hooks/useResource.ts`: `useResource` (effect-
  driven, detail routes: loading on mount, reload on dep change, retry, stale-
  resolve cancellation) and `useSubmission` (submit surfaces: starts idle, submit
  → loading, retry re-runs the last submission).
- `ResourceBoundary` in `design-system/components/` declares the render mapping:
  loading → skeleton prop, missing → EmptyState prop, failed → ErrorState with
  retry, idle → idle prop, loaded → children(data).
- `ErrorState` built per Rule #10 mirroring EmptyState's API, `role="alert"`,
  retry affordance.
- List views (CatalogEmpty/ListDetailEmpty URL-filter semantics) stay out of
  scope, per the ticket's caution.

Resolution (commit 314217f): built `Resource<T>` core + `useResource` /
`useSubmission` hooks + `ResourceBoundary` + `ErrorState`; migrated all
fourteen call sites. Outcomes verified: (1) PlantDetail.test.tsx simulates an
api rejection and observes the alert + working retry; (2) the sentinel greps
(`| null | undefined>(undefined)`, `hasSearched`/`setPending`, `T[] |
undefined`) return zero feature-component hits; (3) ErrorState is catalogued
in /design-system beside Skeleton and EmptyState, and Rule #10 in the README
now documents the mechanism. 480 tests green; production build clean.

## Related work
- DSGN-001 (work/3-done) — unified the visuals and standardized the tri-state as an interim convention; commits 05b7371, 4fdd6e5
- design-system README, Rules #10 (empty, loading, and error states)
