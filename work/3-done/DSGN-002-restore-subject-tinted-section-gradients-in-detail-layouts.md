---
id: DSGN-002
type: design
status: resolved
created: 2026-07-12
---

# DSGN-002: restore subject-tinted section gradients in detail layouts

## Problem

The DSGN-001 migration onto DetailSection flattened two section-background treatments the old layout rendered with richer, subject-tinted gradients.

1. PlantDetail's "What This Plant Teaches" section (src/components/plants/PlantDetail.tsx:356) now renders through DetailSection.Gold, whose surface is a two-stop from-gold-500/[0.06]-to-transparent wash (src/components/design-system/components/DetailSection.tsx:40); the pre-migration section (live at https://elevated-frequency.github.io/14hec/plants/44) used a three-stop 135° gradient — amber upper-left through a dark middle at 40% to a purple/magenta right edge — plus a layered amber glow box-shadow and a blurred warm ambient orb in the upper-right.
2. The natal chart's Sun/Moon/Rising result sections (src/components/astrology/NatalChartResults.tsx:82-123) all render an identical DetailSection.Celestial; pre-migration each role's card carried a gradient tinted to match its form-heading color — Sun amber, Moon blue, Rising rose — the same tints the form headings still use (src/components/astrology/NatalInput.tsx:22-24).

DSGN-001's discovery notes explicitly flagged both as value to preserve ("parameterize them, don't flatten them"; per-role natal cards listed as value-adding customizations).

## Goal

The new detail layouts carry the same gradient sophistication as the pre-migration views, expressed through the design system.

## Outcome

On /plants/:id, the "What This Plant Teaches" section background visually matches the old treatment — amber in the upper-left fading through a dark middle to a purple/magenta right edge, with the warm glow. On the natal chart results, the Sun, Moon, and Rising sections each carry a gradient tint that visibly corresponds to its form-heading tint (Sun yellow/amber, Moon blue, Rising rose/pink), so a user can connect each form control to its result section by color.

## Why it matters

The gradients are part of the premium glassmorphism design language; their flattening is a visual regression from the shipped site. The natal role tints also carried meaning — the color correspondence between form headings and result sections helped users map inputs to results. DSGN-001's acceptance criterion was "visual parity," so this is unresolved debt against it.

## Discovery notes

Old CSS worth consulting: teachings wrapper at 34bfbfb~1 src/components/plants/PlantDetail.tsx lines 317-326 (three-stop gradient, box-shadow stack, blurred orb div); natal ROLE_CONFIG gradients at 4fdd6e5~1 src/components/astrology/NatalInput.tsx lines 23-26 (135°, role tint at 0.08 fading to rgba(16,15,12,0.85)).

Advisory: this looks like the tone-surface vocabulary in DetailSection needing richer entries (a multi-stop gold-to-purple surface for teachings; role-tinted celestial surfaces for Sun/Moon/Rising) rather than per-view inline styles — keep the natal tints shared with NatalInput's heading colors so form and results can't drift. Tone→class mappings are unit-testable; the rendered gradient itself is not verifiable in jsdom, so final verification is visual against the deployed old site.

## Related work

- DSGN-001 (migration commits 34bfbfb, 05b7371, 4fdd6e5 — where the flattening happened; its notes said "parameterize them, don't flatten them")
- ARCH-002

## Working

- Re-validated: DetailSection.tsx:40 gold surface is still the flat two-stop wash; NatalChartResults.tsx:82 still renders all three role sections as identical DetailSection.Celestial. Issue applies.
- Token audit: `earth-950` (#100f0c) IS the old dark-standard rgb(16,15,12); `gold-500` (#f59e0b) IS the old amber rgba(245,158,11); stock `purple-500`/`blue-500`/`rose-500` match the old tint rgbas exactly. The whole restoration is expressible in token utilities (charter #2) — no raw rgba needed in components.
- Plan: (1) add a `glass-gold` boxShadow token to tailwind.config.cjs carrying the old teachings glow stack (inset amber highlight + amber ambient glow + depth — raw rgba lives in the config, where tokens are defined, like the existing glow-* shadows); (2) enrich DetailSection's gold tone surface to the three-stop 135° wash (gold-500 upper-left → earth-950 at 40% → purple-500 edge) with the glow shadow and the blurred warm orb as an `after:` pseudo-element — pure Tailwind, no inline styles; (3) add sun/moon/rising tones — celestial glass + role-tinted wash (amber/blue/rose over earth-950), icons tinted to the exact classes NatalInput's form headings use (text-amber-400 / text-blue-300 / text-rose-300); (4) NatalChartResults maps role → tone via the dynamic `tone` prop (charter #3's genuinely-dynamic exception); (5) catalog demos for the enriched gold and the three natal tones.
- Drift guard: DetailSection unit tests pin the natal icon tints to the same literal classes NatalInput's ROLE_CONFIG uses, with comments pointing both ways.
- Tests: extend DetailSection.test.tsx (gold wash + glow classes; sun/moon/rising surfaces and icon tints); extend NatalInput.test.tsx (role section carries its role-tinted surface). Existing NatalInput characterization (headings, facts, links, synthesis) must stay green.
- RESOLVED (a2fde9c): gold tone restored to the three-stop sacred wash + `shadow-glass-gold` glow + `after:` orb; sun/moon/rising tones added and adopted by NatalChartResults via the dynamic tone prop; catalog demos added. 530/530 tests green; production build passes; compiled CSS verified to carry the exact old stop values (rgb(16 15 12 / .88) at 40%, amber/purple edges) and utility-layer ordering confirmed to beat `.card`'s box-shadow. JournalView's Gold section inherits the sacred wash — consistent with the gold=teachings/journal/sacred domain language. Rendered-gradient verification in a real browser remains for the human (no browser driver in this environment), per the ticket's own note.
- AMENDED per reporter: the natal form labels themselves had also lost their role tints — Type.SectionLabel bakes text-earth-300 (the dim register is the variant's meaning), so the tint on the same element won or lost by stylesheet order: in compiled CSS earth-300 beat amber-400 and blue-300 but lost to rose-300, leaving only the Rising label colored. Fixed structurally — the tint now sits on an inner span where no baked color competes — with a test pinning all three tints clear of the dim register.
