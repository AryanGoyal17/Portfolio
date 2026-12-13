# DetectionFrame

Corner brackets plus an optional confidence tag that mark something the "model" found: a hero highlight, a hovered project card, the logo mark.

## States

- **candidate**: 1px dashed `detect-candidate` border, muted mono confidence below 0.60. Used only inside the scan viewport while scanning.
- **locked**: four `accent` brackets (`bracket-size` × `bracket-weight`) at the corners, tag above the top-left corner: `detect-tag` type, `accent` fill, `on-accent` text, `radius-sm` 0, padding 1px 5px.
- **hover / focus**: same as locked, applied to an interactive card while it is hovered or keyboard-focused; the card's border also turns `accent-border`. Brackets snap in over `--dur-fast` with `--ease-snap`.

## Usage

- Wrap inline text (a highlight phrase), a card, or a media box. The frame adds 2–6px of padding around inline text so brackets don't touch letters.
- Tag text: `<class> <confidence>`, lowercase, two decimals.
- Max three locked frames visible at once. Never frame body paragraphs or headings as a whole.
- Brackets and tag are `aria-hidden="true"`; the thing inside stays fully readable and the tag's meaning appears in nearby text.
- Reduced motion: show locked state immediately, no snap.

The consumer provides the target content and the tag text.
