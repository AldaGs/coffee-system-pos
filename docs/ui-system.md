# UI shape system

How TinyPOS draws corners and borders. Everything lives in
[`src/styles/ui.css`](../src/styles/ui.css), which `main.jsx` loads before
`index.css` so app-specific rules can still override it.

## The look

- **Squircles.** Every rounded corner uses `corner-shape: squircle`
  (Chrome/Edge). Safari and Firefox ignore it and show plain rounded corners.
  Pills, circles, the switch and round FABs stay `corner-shape: round`.
- **Concentric corners.** A container's radius is the radius of what it holds
  plus its padding, so nested corners share a centre.
- **Thin strokes.** Hairlines are 1px. Anything that used to be thicker is drawn
  at half width (2px → 1px, 4px accent bars → 2px).

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--r-xxs` … `--r-2xl` | 4, 6, 8, 12, 16, 24, 32px | Radius scale |
| `--r-pill` | 9999px | Pills |
| `--r-min` | `--r-sm` (8px) | Radius of controls inside containers |
| `--stroke` | 1px | Hairline borders |
| `--stroke-strong` | 1px | Former 2px borders |
| `--stroke-accent` | 2px | Colored top bars on cards |

Old inline values were snapped: 10 → 12, 14 → 16, 18/20 → 24, 32/34 → 32.

## Classes

**Containers.** Each one stores its padding in `--pad`, and its radius is
`--r-min + --pad`.

| Class | Padding | Radius |
| --- | --- | --- |
| `ui-card` (`--accent` + `ui-card--accent` for a top bar) | `--admin-padding` (32 / 16px) | 40 / 24px |
| `ui-modal` (inside `ui-overlay`) | 24px | 32px |
| `ui-panel` | 18px | 26px |
| `ui-inset` (`--bordered`), `ui-tile`, `ui-note` | 12px | 20px |
| `ui-tile--sm` | 8px | 16px |

Set `'--pad'` inline, not `padding`, or the corners stop lining up:

```jsx
<div className="ui-inset" style={{ '--pad': '6px', display: 'flex', gap: 8 }}>
  <button className="ui-btn ui-btn--solid">Restante</button>
  <button className="ui-btn">Dividir</button>
</div>
```

**Controls.** `ui-btn` (`--lg`, `--xl`, `--block`, `--pill`, `--solid`,
`--outline`, `--soft`, `--ghost`, `--dashed`), `ui-icon-btn`, `ui-input`
(`--sm`, `--lg`, `--brand`, `.is-invalid`), `ui-label`, `ui-pill` (`--solid`,
`--outline`, `--tag`), `ui-banner`, `ui-eyebrow`. Inside a container they take
`--r-min`; on their own they use their own radius.

**Tones.** Colour comes from `--tone`, set by a class, and every `ui-` element
above follows it:
`tone-brand`, `tone-success` (cash), `tone-info` (card), `tone-purple`
(transfer, discounts), `tone-danger`, `tone-warning`, `tone-whatsapp`,
`tone-pink` (loyalty), `tone-sky`, `tone-slate`, `tone-amber`, `tone-crimson`.
For a one-off colour, set `style={{ '--tone': '#16a085' }}`.

```jsx
<button className="ui-btn ui-btn--lg ui-btn--solid tone-success">Efectivo</button>
<span className="ui-pill ui-pill--outline ui-pill--tag tone-success">PAGADO</span>
```

**Utilities.**
- `ui-r-xxs` … `ui-r-2xl`, `ui-r-pill`, `ui-r-round`, `ui-r-card`: fixed radius.
  These are `!important`, because they replaced inline styles that used to beat
  class rules.
- `ui-border`, `ui-sep-t/b/l/r` (+ `ui-sep--dashed`): 1px `var(--border)` lines.

## Rules for new UI

1. Use `ui-` classes and tokens. Don't write inline `borderRadius` or
   `border: '1px solid var(--border)'`.
2. Keep borders at 1px. For emphasis, use `--stroke-accent` or colour, not
   width.
3. Inline styles are for layout (flex, gaps, margins) and truly dynamic values.
4. Out of scope: the Konva editors (`menuCanvas`, `floor`), icon stroke widths,
   and the receipt image components (`TicketImage`, `FlyingReceipt`).

## Not done yet

- About 25 shared JS style objects (`inputStyle`, `card`, `btn`… in admin
  tabs) are still objects. Their radii use `--r-*` tokens.
- At 6 to 12px, squircles read almost square. The softness can be tuned by
  raising those tokens.
