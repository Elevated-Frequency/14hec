# work — design

Design tickets establish or evolve canonical patterns in the design system
(`src/components/design-system`) and bring feature code onto them. The
deliverable is working, documented components — not sketches.

## Deliverables

1. **Components in the design system** — atoms/molecules/layouts under
   `src/components/design-system/`, following the charter in its `README.md`
   (compound-component variants, token colors only, no inline style objects).
2. **Catalog documentation** — every new component appears in the interactive
   catalog (`/design-system` route) with a representative demo. The catalog is
   the living spec; a component absent from the catalog is not done.
3. **Feature adoption** — the feature views named in the ticket's Outcome
   render through the new components. A pattern with zero adopters is not done
   (see the unadopted-headers lesson, commit aa22e1d).

## Test approach

- **Unit tests** for each new design-system component (colocated, jsdom only
  when rendering is required) — render, roles/labels, variant behavior.
- **Characterization tests first** for each feature view before migrating it:
  capture the headings, landmarks, link targets, and key content the view
  renders today; migration must keep them green (visual parity proxy).
- Full suite green before each commit.

## Definition of done

- Ticket Outcome states are observable in the running app.
- New components meet WCAG 2.2 AA (semantic elements first; keyboard
  operability; visible focus; names/roles).
- Migrated views contain no hand-rolled structural markup, no inline
  `style={{}}` objects for surfaces/borders, and no per-view color-map
  constants that duplicate design-system tokens.
- Commits reference the ticket id; large migrations may land as a series of
  per-view commits under the same ticket.
