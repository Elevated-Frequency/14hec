---
id: RFCTR-002
type: refactor
status: resolved
created: 2026-07-13
---

# RFCTR-002: codebase-wide naming alignment to the two-vocabulary standard

## Problem
Names across the codebase drift from the two-vocabulary standard in CLAUDE.md (§Domain Language) and the naming skill, in six recurring ways:

1. **One role, five suffixes** — the browse/catalog-page role is named `PlantList`, `AilmentNavigator`, `WellnessNavigator`, `DoctrineExplorer`, `EntheogenicGuide`, `HMBSView`, `PlanetsView`, `SignsView`, `JournalView`, `CollectionsView` while siblings use `BodySystemsList`, `PreparationList`, `SeasonalList`, `JournalList`, `CollectionsList` — a reader cannot infer a component's role from its suffix.
2. **One word, two concepts** — `ViewMode` = `'new'|'edit'|'view'` in `src/components/journal/JournalView.tsx:15` but `'detail'|'new'|'edit'` in `src/components/collections/CollectionsView.tsx:17`.
3. **Mixed verb vocabulary** — `src/lib/astro/` and the astrology engines mix `get*`, `compute*`, `find*`, `longitudeTo*` for value-returning calculations; data stores mix CRUD verbs (`createEntry`/`createCollection` vs `recordPlantView` in `src/data/recent-plants-store.ts:28`).
4. **Dishonest or vague single names** — `slug()` at `src/components/astrology/AstrologyShared.tsx:16` only lowercases (no slugification); `runCrossReference` at `src/components/crossref/CrossReference.tsx:40` uses a vague verb; `touchCollection` at `src/data/collections-store.ts:63` is a unix idiom from neither vocabulary; `computeFromBirthData` in `src/components/astrology/PlanetaryTiming.tsx` hides validate+parse+compute; `enrichEntry` at `src/data/journal-store.ts:46` names no result.
5. **Module-name problems** — `AstrologyShared.tsx` is a grab-bag name; `glyphSampler.ts` exists with divergent implementations in both `design-system/atoms/SandIcon/` and `design-system/components/planet/`; computation modules split between `-calc` and `-engine` suffixes (`natal-chart-calc.ts`, `natal-engine.ts`, `crossref-engine.ts`); `ASTROLOGY_LIST_WIDTH`/`ASTROLOGY_TOP_INSET` are layout constants wearing a feature prefix.
6. **Near-homograph locals** — `planets`/`plants` as sibling states in `src/components/plants/PlantList.tsx:72-75`.

## Goal
Every name in the codebase is drawn honestly from one of the project's two vocabularies, with one word per concept and one concept per word.

## Outcome
A contributor reading any exported symbol in isolation can tell its role and vocabulary without opening the file: all browse-page components share a single role suffix and all detail components another; no identifier means different things in different files; each value-returning-computation verb and each store CRUD verb is used consistently codebase-wide; no module name is duplicated across directories with divergent contents. All 446+ tests stay green and no user-facing URL changes.

## Why it matters
Three contributors work in parallel branches (`james/*`, `shannon/*`, `rafa/*`); unpredictable names slow navigation and invite each new feature to coin a sixth suffix. CLAUDE.md declares the two-vocabulary rule a standing constraint, and the recent design-system consolidation (DSGN-001) made the remaining fragmentation more visible.

## Discovery notes
- The suffix decision is the keystone: `*List` + `*Detail` is already the majority family (BodySystems, Preparation, Seasonal, Journal, Collections use it); standardizing on it touches ~8 renames plus route-component imports. URLs must not change — renames are file/symbol-only; the 19-route smoke test and 446-test suite are the safety net.
- Component file renames should keep file name matching primary export, so most renames are file+symbol pairs; `git mv` preserves history.
- Reviewed and deliberately NOT flagged: `handleClick`/`handleKeyDown` (established React convention), physics vocabulary in SandIcon/WindDrift (established web-animation terms), the `filter*` pure-function family (consistent), CSS class names in `globals.css` (honest), Badge/Header/Layout/Section families (exemplary — preserve).
- Deprecated `StatCard`/`DomainCard`/`LinkCard`/`Text` carry documented deprecation notices — leave them.
- `routes.ts` key `entheogenic:` vs path `/entheogens` is a minor key/path mismatch worth folding in.
- `ListItemViewModel` (design-system `List.tsx:4`) imports MVVM jargon; consider a plainer React-vocabulary name.
- Suggest working in compile-safe batches (one vocabulary decision per commit), letting `tsc` enforce completeness of each rename; characterization tests already exist.
- If `CollectionsView`/`JournalView` resist renaming because each genuinely multiplexes list/detail/form modes, that is an architecture smell — route it to a follow-up ticket rather than forcing a suffix.

## Related work
- DSGN-001, ARCH-001, ARCH-002, RFCTR-001, MAINT-001 — recent consolidations this aligns names with; MAINT-001 trimmed `AstrologyShared` but the grab-bag module remains
- commit c92bd37

## Working

Re-validated 2026-07-13 — all six problems still present. Constraint from the human: one commit per rename, names only; structural smells go to `/work-scope` as future work.

Corrections to the ticket during re-validation:
- `computeFromBirthData` lives in `NatalInput.tsx:107` (ticket said PlanetaryTiming). It validates + sets error state + computes — honest rename exposes the "and"; the split itself is out of scope.
- `JournalView`/`CollectionsView` are detail/form pages (routed `new`/`:id`/`:id/edit`), not browse pages → they join the `*Detail` family, not `*List`. They do NOT resist renaming, so no architecture follow-up needed for them.
- Sidebar labels ("Doctrine Explorer", "Seasonal Guide") are display names and stay untouched — `SeasonalList` under label "Seasonal Guide" is the precedent.

Rename decisions (browse family standardizes on the majority `*List` + `*Detail`):
| current | new | rationale |
|---|---|---|
| AilmentNavigator | AilmentList | browse family |
| WellnessNavigator | WellnessList | browse family |
| HMBSView | HMBSList | browse family |
| DoctrineExplorer | DoctrineList | browse family; UI label keeps "Doctrine Explorer" |
| EntheogenicGuide | EntheogenList | browse family; singular noun like PlantList |
| SignsView / SignDetailView | SignList / SignDetail | browse+detail family |
| PlanetsView / PlanetDetailView | PlanetList / PlanetDetail | browse+detail family |
| JournalView | JournalEntryDetail | it is the entry detail/form page |
| CollectionsView | CollectionDetail | shows one collection; type import aliased like PlantDetail.tsx precedent |
| ViewMode (journal) | JournalEntryMode | one word per concept |
| ViewMode (collections) | CollectionMode, value 'detail'→'view' | aligns read-only mode word with journal |
| enrichEntry | toJournalEntry | StoredEntry→JournalEntry transformation, toX pattern |
| touchCollection | markCollectionUpdated | names the effect; drops unix idiom |
| runCrossReference | getCrossRefResultSet | get* is the codebase lookup verb; names the result |
| getSunTimes / getNextSunrise / getPlanetaryTiming | compute* | compute* = derived calculation; get* stays for table lookups (getDayRuler, getPlanetForHour) |
| computeFromBirthData | validateAndComputePlacements | honest about both jobs |
| flatten (db.ts) | toCommaSeparated | it joins, it doesn't flatten |
| findPrep | findPreparationByName | expands abbreviation; codebase says "Preparation" |
| planets/signs states in PlantList | planetOptions/signOptions | kills planets/plants near-homograph |
| ASTROLOGY_LIST_WIDTH / ASTROLOGY_TOP_INSET | SIDEBAR_WIDTH_CLASS / TOP_INSET_CLASS | layout constants; class-string qualifier; module gives context |
| slug (AstrologyShared) | toSlug | toX transformation pattern |
| AstrologyShared.tsx | AssociatedPlants.tsx | file named for primary export |
| planet/glyphSampler.ts | glyphProfile.ts | primary export GlyphProfile; ends duplicate module name |
| routes.ts key entheogenic | entheogens | key matches path |
| ListItemViewModel | RoutedListItem | drops MVVM jargon; Routed* prefix established by RoutedListDetailLayout |

Deliberately kept: `recordPlantView` (side-effecting verb honestly names the effect; the store is an MRU, not CRUD), `handleClick`/`handleKeyDown`, `acceptDisclaimer` (reads correctly as onAccept handler), api.ts `severityOrder` trio (not in ticket scope), physics vocabulary.

Non-naming issues discovered, to route to /work-scope as future work:
1. `getOptimalActivities` duplicated verbatim in PlanetaryTiming.tsx:22 and PlanetaryTimingDetail.tsx:25.
2. Two glyph-sampling implementations (SandIcon/glyphSampler.ts and planet/glyphProfile.ts) with overlapping purpose.
3. AssociatedPlants.tsx (né AstrologyShared) still carries layout constants + a slug util alongside the component — misplaced members.

Test strategy: renames are behavior-preserving; the existing 531-test suite is the characterization net. Per commit: `tsc -b` (type-checks all of src incl. tests) + colocated tests; full suite at milestones and at the end.

Resolution 2026-07-13: all 29 renames landed, one commit each (2222220…d314aec on jonathan/rfctr-002-naming). Full suite green (531/531), production build green, no URL changes. Remaining "Doctrine Explorer"/"Entheogenic Guide"/"Seasonal Guide" occurrences are UI display strings and docs — intentionally preserved. Follow-ups filed: MAINT-002 (getOptimalActivities duplication), MAINT-003 (home the astrology layout constants + toSlug), RFCTR-003 (unify or justify the two glyph-sampling implementations).
