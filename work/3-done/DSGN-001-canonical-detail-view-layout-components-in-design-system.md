---
id: DSGN-001
type: design
status: resolved
created: 2026-07-12
---

# DSGN-001: canonical detail-view layout components in design system

## Problem

The design system (src/components/design-system) has canonical list-side layouts (CatalogLayout, ListDetailLayout, TableLayout) and a headers family (HeroHeader, GlassPanelHeader, CardHeader, InlineHeader — commit aa22e1d), but no canonical detail-view layout — and the headers family has zero adopters outside the design system (grep-verified). Every feature detail view hand-rolls the same page anatomy from global CSS classes (hero-section, card, card-glow-*, inner-panel, badge badge-*, evidence-badge, table-header/table-row) and inline style objects.

The full inventory, by feature (routes from src/App.tsx:73-135):

| Feature | Example route | Detail component | Routing shape |
| --- | --- | --- | --- |
| Plants | /plants/44 | plants/PlantDetail.tsx (603 lines) | PageGutter full page |
| Ailments | /ailments/123 | ailments/AilmentDetail.tsx | PageGutter full page |
| Wellness Goals | /wellness/1 | wellness/WellnessDetail.tsx | PageGutter full page |
| Preparations | /preparations/6 | preparations/PreparationDetail.tsx | PageGutter full page |
| Entheogens | /entheogens/plants/44 | plants/EntheogenicPlantDetail.tsx (and protocols/:slug → EntheogenicProtocolDetail.tsx) | nested Outlet pane inside EntheogenicGuide (ListDetailLayout) |
| Body Systems | /body-systems/12 | bodysystems/BodySystemsDetail.tsx | PageGutter full page |
| Signs | /astrology/signs/gemini | SignDetailView in astrology/SignsView.tsx | nested Outlet pane inside RoutedListDetailLayout under AstrologyShell |
| Planets | /astrology/planets/mercury | PlanetDetailView in astrology/PlanetsView.tsx | nested Outlet pane inside RoutedListDetailLayout under AstrologyShell |
| Natal Chart | /astrology/natal-chart (post-submit) | astrology/NatalInput.tsx (481 lines; results region lines 330-478) | in-component form→results swap; no separate result component |
| Planetary Timing | /astrology/planetary-timing/venus | astrology/PlanetaryTimingDetail.tsx | PageGutter full page |
| Heart Mind Body Spirit | /hmbs/heart | sanctuary/HMBSDomainDetail.tsx | PageGutter full page |
| Seasonal Guide | /seasonal/autumn | sanctuary/SeasonalDetail.tsx | PageGutter full page |
| Doctrine Explorer | /doctrine/44 | sanctuary/DoctrineDetail.tsx | nested Outlet pane inside DoctrineExplorer |
| Cross-Reference | /crossref (post-submit) | crossref/CrossReference.tsx (503 lines; results region lines 300-500) | in-component form→results swap; no separate result component |

Adjacent detail-mode views with the same anatomy: journal/JournalView.tsx (view mode) and collections/CollectionsView.tsx (detail mode).

The hand-rolling drifts across views: three different not-found patterns (Navigate-away vs bare text vs skeleton-forever), three different loading patterns (skeleton grid, "Loading…" text, none at all — Natal Chart and Cross-Reference have no pending UI and no error handling), mixed legacy Text vs Type typography, per-view ad-hoc color-map constants (CATEGORY_COLORS, DOMAIN_TINT, ROLE_CONFIG, COLOR_OPTIONS), and the severity badge (red/amber/yellow) duplicated inline in at least four places (PlantDetail contraindications, AilmentDetail plants-to-avoid, BodySystemsDetail, CrossReference plants-to-avoid).

## Goal

Feature detail pages compose entirely from canonical design-system detail-view components, so feature work concentrates on data and user value instead of bespoke visual design.

## Outcome

The /design-system catalog documents a canonical detail-view layout and its constituent parts (detail header, content section, key-value facts, tag lists, related-entity lists, callouts, loading skeleton, not-found state) covering all three routing shapes in use (full-page detail, list-detail outlet pane, form-results view). Every feature detail view in the inventory table above — Plants, Ailments, Wellness Goals, Preparations, Entheogens (plant and protocol), Body Systems, Signs, Planets, Natal Chart results, Planetary Timing, HMBS, Seasonal Guide, Doctrine Explorer, and Cross-Reference results — renders through those components with visual parity and no hand-rolled structural markup or inline style objects. The Journal and Collections detail modes either render through the same components or have filed follow-up migration tickets.

## Why it matters

Every feature currently re-implements page anatomy, churning contributor time on visual design and producing inconsistent UX (sibling pages differ in loading, not-found, badge, and heading treatments) and uneven accessibility. The design-system charter's promise — canonical layouts as source of truth — is only half-delivered: lists yes, details no.

## Discovery notes

(all advisory)

- Shared anatomy in 10+ views: hero/header region (title, badges, back nav), sectioned body of cards with icon + SectionTitle headings, inner-panel key-value/related-item rows, badge pill lists, responsive 1→2-column grids, fade-in entrance, skeleton loading.
- The system is already close: HeroHeader (gradient + orbs + divider), GlassPanelHeader, CatalogHeader (has backTo), Notice, Badge, RecordTable, FlatListRow, and the Type scale cover most of a detail template; the work is largely composition plus a few missing pieces.
- Missing pieces the inventory suggests: content-section card with tone variants (replacing card/card-glow-*), key-value fact (a private DetailFact helper is already duplicated in SignsView.tsx and PlanetsView.tsx — extraction candidate), related-entity link list (plant-link buttons hand-rolled in NatalInput, CrossReference, AilmentDetail, WellnessDetail), evidence badge (evidence-badge CSS → Badge variant), severity badge (duplicated four times, see problem), loading skeleton, not-found state, empty/idle result state (NatalInput and CrossReference each hand-roll idle, searched-empty, and per-section-empty states).
- Natal Chart and Cross-Reference specifics: each is a single ~500-line component whose form aside and results section are separated in JSX but not extracted into components; the results regions are entirely hand-coded (inline rgba style objects for key-value tiles, e.g. `rgba(36, 34, 30, 0.5)` in NatalInput.tsx:364-390 and `rgba(255, 255, 255, 0.03)` in CrossReference.tsx:348-351). Carving the results view out as a composable detail surface is a prerequisite for either to adopt a canonical layout. Neither has loading or error UI around its async fetches.
- Anomalies to refactor away (not value-adding): inline style backgrounds where token classes exist; per-view color-map constants; the three competing not-found patterns; Text/Type mix; raw Link back-nav in HMBSDomainDetail vs Button.Ghost elsewhere; NatalInput's form mixing design-system Select (manual mode) with raw inputs styled by a local inputClass string (birth-data mode) while CrossReference's form uses design-system Select throughout.
- Value-adding customizations to preserve as slots/variants: PlantDetail's 4-quadrant teachings grid and living-presence grid, DoctrineDetail's teaching-domain tabs, EntheogenicProtocolDetail's timeline, CrossReference's dual green/red result families (recommended vs plants-to-avoid) and plant-grouping of correspondence rows, Natal Chart's per-role (Sun/Moon/Rising) cards and chart-synthesis card, category/domain-driven hero gradients (parameterize them, don't flatten them).
- The form halves of Natal Chart and Cross-Reference are out of scope for the detail layout itself — but the boundary between form and results should let the results pane adopt the canonical layout independently.
- Constraints: WCAG 2.2 AA is definition-of-done; characterization tests before migrating views (TDD skills exist). Migration can be staged per view during work, but the outcome covers all fourteen listed features.

## Related work

- cb8fea8 — canonical layouts: mobile support, surfaces, and content-first strategy
- aa22e1d — headers family added to design system (built but unadopted)
- b5a700a — Text atom + typography migration (incomplete; 11 detail views still on deprecated Text)
- e92a0b4 / 0705e4d / b1ba812 — Button, LinkCard, StatCard/DomainCard atoms

## Working

- 2026-07-12 — Re-validated: headers family still unadopted, all 14 views still hand-rolled. Backfilled the previously-stub design-type workflow (deliverables: components + catalog + adoption; characterization tests; WCAG AA gate).
- Component family built TDD-first and committed (34bfbfb): DetailSection (toned section cards wrapping the glass surfaces), DetailFactList/DetailFact (dl/dt/dd), DetailLinkList (+Item), Skeleton + Skeleton.Detail, EmptyState, Badge severity role, heroGradients/heroOrbs catalog extracted for HeroHeader consumers.
- Badge extended with body-system category, relevance-*, and correspondence-* roles (1c05937) — kills BodySystemsDetail's three local color maps; correspondence-clinical (blue) kept distinct from evidence clinical (green). Planet gradient catalog completed (mercury/jupiter/saturn).
- Standardized non-happy paths: tri-state data (undefined=loading → Skeleton.Detail, null=missing → EmptyState with back action) replaces the three competing patterns.
- Migration running as parallel agent batches; shared design-system files are frozen during batches (pre-populated to avoid write conflicts).
- All 14 feature detail views migrated across two agent batches (05b7371, 4fdd6e5): characterization tests first for every view (60+ new tests), navigation buttons → real links, loading/not-found unified, per-view color maps deleted. Natal/CrossRef results extracted to NatalChartResults/CrossReferenceResults; both gained previously-missing loading states.
- Full suite 446/446 green; tsc clean; production build passes. Only remaining inline styles in detail regions are data-driven (power-color hex swatches, config gradients through GlassPanelHeader/HeroHeader props) — the documented exceptions.
- Follow-ups filed: RFCTR-001 (Journal/Collections detail modes), MAINT-001 (dead AstrologyShared helpers), IMPRV-001 (neutral badge role — flagged by four independent migrations).
