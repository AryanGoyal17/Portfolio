# Button

Primary, secondary and text buttons for calls to action such as View work, Résumé and Email me.

- **primary**: `accent` fill, `on-accent` text, `label` type, `radius-md`, height 48px (40px in the navbar), padding 0 22px. One per view area at most.
- **secondary**: `surface` fill, 1px `border-strong`, `text` colour, same sizes.
- **text**: no box, `accent` colour, `label` type; for "Case study →" style links.
- Hover: primary to `accent-hover`; secondary border to `accent-border`. Transition `--dur-fast`.
- Focus: 2px `focus-ring` outline, offset 2px.
- Links that navigate are `<a>`; actions (copy email, open palette) are `<button>`. Minimum height `tap-min`.

The consumer provides the label and href or handler.
