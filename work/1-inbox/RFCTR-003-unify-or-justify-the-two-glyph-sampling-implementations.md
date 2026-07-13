---
id: RFCTR-003
type: refactor
status: deferred
created: 2026-07-13
---

# RFCTR-003: unify or justify the two glyph-sampling implementations

## Problem

Two glyph-rasterization modules overlap in purpose:
`src/components/design-system/atoms/SandIcon/glyphSampler.ts` (rasterizes an
`IconSource` to a silhouette mask + opaque-pixel arrays, async SVG path) and
`src/components/design-system/components/planet/glyphProfile.ts` (rasterizes a
glyph string to an opaque-pixel profile for morphing). Both draw a glyph to an
offscreen canvas and extract opaque pixel coordinates with `ALPHA_THRESHOLD`
80; they were both named `glyphSampler.ts` until RFCTR-002 renamed one.

## Current status — deferred

The two samplers are allowed to remain separate for now. The sand and glyph
particle effects are being actively iterated on in an external library; merging
the samplers in this repo prematurely would create churn and likely need to be
revisited once that work stabilizes. Revisit this ticket when the external
iteration settles.

## Goal

One canvas-glyph-sampling foundation serves both particle systems, or the
divergence is deliberate and documented.

## Outcome

Either both SandIcon and the planet cluster sample glyphs through one shared
module, or each module carries a short note stating why the implementations
are intentionally separate; no verbatim-duplicated sampling logic remains; all
tests stay green.

## Why it matters

Parallel implementations of the same canvas technique double the maintenance
surface (font fallbacks, threshold tuning) and already drifted apart silently.
However, merging them now would be premature — the sand/glyph effects are in
active flux in a separate library, and any unification here would likely be
invalidated by upstream changes.

## Discovery notes

The SandIcon version is the richer one (font fallback chain for zodiac/planet
glyphs, async SVG rasterization); the planet version is a lean profile
builder. Consolidation may mean the planet module consumes SandIcon's sampler
and post-processes, or extracting a tiny shared rasterize-and-scan core. If
consolidation turns out to change render behavior, stop and re-scope. Advisory
only.

## Related work

- RFCTR-002 (name collision surfaced the duplication)
- commit 9153c81 (planet picker spike origin)
