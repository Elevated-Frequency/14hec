---
id: ARCH-002
type: architecture
status: resolved
created: 2026-07-12
resolved: 2026-07-12
---

# ARCH-002: domain-shaped nested routes with design-system-owned page layout

## Problem
src/App.tsx organizes the route tree by layout mechanism, not by domain: viewport-owning routes sit flat (lines 76-110) while most detail routes live inside a PageGutter wrapper group (lines 113-133). Each feature's list and detail are declared far apart (/plants at line 85, /plants/:id at line 115), and only three features (doctrine, entheogens, astrology signs/planets) nest detail under list. Page chrome (gutter px-4 md:px-8 py-6 max-w-7xl) is applied by route position — a detail route cannot nest under its list route without losing its layout, because views do not own their own chrome.

## Goal
The route tree reads as the domain — one nested group per feature — with page chrome owned by the design-system layout layer instead of route position.

## Outcome
(1) App.tsx declares every feature's list and detail routes as one nested group and the PageGutter component no longer exists — grepping src for PageGutter returns nothing; (2) every existing URL renders with the same path and the same visual layout/gutter as today — existing integration tests stay green, and no feature changes between catalog and list-detail patterns; (3) the design system models the parent page layout, with the canonical layout components rendering inside it, documented in the /design-system catalog.

## Why it matters
App.tsx is a named high-conflict file — a domain-shaped tree localizes each feature's edits to one block; adding a page currently requires knowing the two-tier gutter trick, and misplacing a route silently drops its chrome; this completes the detail-surface arc (DSGN-001 visuals → ARCH-001 lifecycle → RFCTR-001 CRUD) by removing the last mechanism-shaped seam.

## Discovery notes
(advisory)

Current shape — routes grouped by layout mechanism:

```mermaid
flowchart TD
    L[Layout — viewport, scroll, sidebar] --> V[viewport-owning routes, flat<br>/plants /ailments /preparations …]
    L --> PG[PageGutter route wrapper]
    PG --> D[detail + one-off routes<br>/plants/:id /ailments/:id /wellness/:id Dashboard …]
    V -. same feature, distant declarations .- D
```

Target shape — routes grouped by feature, chrome owned by views:

```mermaid
flowchart TD
    L[Layout — viewport, scroll, sidebar] --> P[/plants/]
    P --> PL["index → PlantList (CatalogLayout owns viewport)"]
    P --> PD["‌:id → PlantDetail (design-system page layout owns gutter)"]
    L --> A[/ailments/] --> AL[index → list]
    A --> AD[":id → detail"]
    L --> MORE[…one nested group per feature…]
```

- react-router hint: nesting does not force the list to stay mounted — a parent `<Route path="/plants">` with no element renders `<Route index>` (list) or `<Route path=":id">` (detail) directly, so catalog features keep full-page detail replacement. The persistent-pane features (signs/planets/doctrine/entheogens) already model the parent-element-with-Outlet shape via RoutedListDetailLayout.
- Human's direction: adjust all the canonical layout components (CatalogLayout, TableLayout, ListDetailLayout + the detail surfaces) to support the refined contract — the design system models the parent layout, each canonical feature layout renders inside it.
- The gutter values PageGutter applies (PageGutter.tsx:15) and the width caps detail views self-apply (max-w-4xl/5xl) could both be absorbed by one design-system page-layout primitive so a view is self-sufficient wherever it is routed.
- Constraint: URL paths must not change — the PWA's links are shareable.
- While in there, verify scroll-reset behavior per route: ScrollToTop scrolls window (App.tsx:45-51) but Layout's inner div owns overflow (Layout.tsx:69) — possibly stale.

## Working

Resolved 2026-07-12. Safety net first: `src/App.routes.test.tsx` — 19 smoke
tests rendering the full App at every canonical URL, written green against the
old tree, kept green through the restructure (the URL contract is the PWA's
shareable surface).

The layout-ownership contract, as built:
- `design-system/layouts/PageLayout` owns the standard page chrome (the old
  PageGutter gutter + a per-view `width` cap: 4xl/5xl/6xl/7xl, literal classes
  for the Tailwind scanner). Views render exactly one of: PageLayout, or a
  viewport-owning canonical layout (CatalogLayout / TableLayout /
  ListDetailLayout). Route position carries no styling.
- All 14 former PageGutter views now render PageLayout themselves: Dashboard
  (6xl), the seven detail routes (4xl/5xl, wrapping their ResourceBoundary so
  loading/missing/failed get the same chrome), HMBS/Seasonal details (default),
  Journal/Collections (5xl), DesignSystem (5xl), PlanetsSpike (default).
- App.tsx is domain-shaped: one nested group per feature (plants, ailments,
  body-systems, preparations, wellness, hmbs, seasonal, journal, collections,
  doctrine, entheogens, astrology — including natal-chart and planetary-timing
  under /astrology — crossref, design-system incl. demo layouts, spike).
  PageGutter is deleted; the grep returns nothing. URL paths unchanged.
- Scroll-reset was indeed stale, as flagged: ScrollToTop scrolled the window,
  which never scrolls (the shell is h-screen overflow-hidden). The reset moved
  into Layout, which owns the scroll pane — it zeroes `scrollTop` on pathname
  change. ScrollToTop is gone.
- Catalog: new "Page" subsection in Layouts documents the contract;
  CatalogLayout/TableLayout docstrings now name PageLayout as their
  gutter-owning sibling instead of referencing PageGutter.

524 tests green (up from 502: +19 route smoke, +3 PageLayout); production
build clean.

## Related work
- DSGN-001 (work/3-done) — commits 34bfbfb…4fdd6e5
- ARCH-001 (work/3-done) — commit 314217f
- RFCTR-001 (work/3-done) — commit ce09a2f
