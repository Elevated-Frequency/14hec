# Work Journal

## Next ticket numbers

- RSRCH: 1
- DSGN: 3
- ARCH: 3
- FEAT: 1
- IMPRV: 2
- MAINT: 4
- A11Y: 1
- RFCTR: 4
- BUG: 1

## Log

- 2026-07-13:06:04:15 — MAINT-003 — done: layout constants and toSlug moved to astrology-layout.ts; AssociatedPlants.tsx exports only the component
- 2026-07-13:06:03:30 — MAINT-003 — started
- 2026-07-13:06:02:45 — MAINT-002 — done: extracted getOptimalActivities to src/lib/astro/optimal-activities.ts; both planetary-timing views import from single source
- 2026-07-13:06:01:30 — MAINT-002 — started
- 2026-07-13:06:00:07 — RFCTR-002 — done: 29 name-only renames — browse pages unified on *List, details on *Detail, ViewMode disambiguated, astro compute* vocabulary, dishonest helpers renamed; follow-ups MAINT-002, MAINT-003, RFCTR-003 filed
- 2026-07-13:05:59:07 — RFCTR-003 — defined: unify or justify the two glyph-sampling implementations
- 2026-07-13:05:59:06 — MAINT-003 — defined: home the astrology layout constants and toSlug
- 2026-07-13:05:59:05 — MAINT-002 — defined: single source for planet optimal activities
- 2026-07-13:05:31:47 — RFCTR-002 — started
- 2026-07-13:04:52:08 — RFCTR-002 — defined: codebase-wide naming alignment to the two-vocabulary standard
- 2026-07-12:18:14:21 — DSGN-002 — done: gold tone restored to three-stop sacred wash + glow + orb; sun/moon/rising tones adopted by natal results; form label tints freed from stylesheet-order conflict
- 2026-07-12:17:58:18 — DSGN-002 — started
- 2026-07-12:17:56:39 — DSGN-002 — defined: restore subject-tinted section gradients in detail layouts
- 2026-07-12:17:36:18 — ARCH-002 — done: route tree nested per feature; PageLayout owns page chrome; PageGutter + ScrollToTop removed; 19-route smoke test guards URLs
- 2026-07-12:17:18:35 — ARCH-002 — started
- 2026-07-12:17:09:12 — ARCH-002 — defined: domain-shaped nested routes with design-system-owned page layout
- 2026-07-12:15:01:57 — RFCTR-001 — done: journal view mode + collections detail mode on the detail family; DetailLinkList action + GlassPanelHeader actions slots added; not-found blanks replaced with EmptyState
- 2026-07-12:14:41:38 — RFCTR-001 — started
- 2026-07-12:14:41:06 — IMPRV-001 — amended: absorption-very-fast tier restored per review; bucketing made case-insensitive
- 2026-07-12:14:37:08 — IMPRV-001 — done: Badge.Neutral/Badge.Muted + absorption scale; five local chip spans replaced, catalog + Rule #7 updated
- 2026-07-12:14:29:57 — IMPRV-001 — started
- 2026-07-12:14:13:07 — ARCH-001 — done: Resource<T> model + useResource/useSubmission/ResourceBoundary/ErrorState; 14 call sites migrated, error leg now recoverable
- 2026-07-12:10:50:06 — ARCH-001 — started
- 2026-07-12:10:47:33 — MAINT-001 — done: dead AstrologyShared helpers deleted; AssociatedPlants extracted onto detail family
- 2026-07-12:10:43:58 — MAINT-001 — started
- 2026-07-12:10:37:12 — ARCH-001 — defined: canonical async resource state model for loading/empty/error
- 2026-07-12:10:01:09 — DSGN-001 — done: all 14 detail views on the canonical detail family; 446 tests green; follow-ups RFCTR-001, MAINT-001, IMPRV-001 filed
- 2026-07-12:10:01:09 — IMPRV-001 — defined: neutral badge role for uncolored chips
- 2026-07-12:10:01:09 — MAINT-001 — defined: delete dead AstrologyShared detail helpers
- 2026-07-12:10:01:09 — RFCTR-001 — defined: journal and collections detail modes onto detail family
- 2026-07-12:09:46:31 — DSGN-001 — detail family built + catalog documented + 8 full-page views migrated (34bfbfb…05b7371); outlet-pane and form-results batches underway
- 2026-07-12:09:17:32 — DSGN-001 — started
- 2026-07-12:09:07:17 — DSGN-001 — rescoped: expanded to all 14 feature detail views, incl. Natal Chart and Cross-Reference post-submit results
- 2026-07-12:08:44:16 — DSGN-001 — defined: canonical detail-view layout components in design system
