# UI styling

How TinyPOS is styled: tokens, shared `ui-` classes, and a CSS Module per
component for one-offs. `main.jsx` loads
[`src/styles/ui.css`](../src/styles/ui.css) before `index.css`, so app-specific
rules can still override it. `ui.css` only imports three files, in cascade
order:

| File | Holds |
| --- | --- |
| [`tokens.css`](../src/styles/tokens.css) | Every shared value: radius, stroke, type, weight, spacing, shadow, z-index; `tone-*` classes |
| [`components.css`](../src/styles/components.css) | `ui-` components (cards, inputs, buttons, pills, blocks, modals) and concentric corners |
| [`primitives.css`](../src/styles/primitives.css) | Utilities, loaded last so they win: separators, `ui-r-*`, squircle rule |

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
| `--fs-xs` … `--fs-3xl` | .75, .85, 1, 1.2, 1.5, 2, 2.5rem | Type scale |
| `--fw-regular` / `--fw-bold` / `--fw-heavy` | 400 / 700 / 800 | Weights (900 folds into 800) |
| `--sp-1` … `--sp-8` | 4, 6, 8, 12, 16, 20, 24, 32px | Spacing scale |
| `--shadow-card` / `--shadow-modal` / `--shadow-pop` | | Card, modal, floating button |
| `--z-fab` … `--z-update` | 900 … 99999 | Stacking layers; see `tokens.css` for the order |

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

**Utilities.** All `!important`: they stand in for inline styles, so they
must beat class rules the way inline did.
- Layout: `ui-flex`, `ui-stack` (column), `ui-row` (centered row),
  `ui-center`, `ui-spread` (space-between), `ui-wrap`, `ui-flex-1`, `ui-grow`
  (flex 1 + min-width 0), `ui-shrink-0`, `ui-gap-1` … `ui-gap-8` (`--sp-*`).
- Text: `ui-text-main/muted/brand`, `ui-fs-xs` … `ui-fs-3xl`,
  `ui-fw-regular/bold/heavy`. Interaction: `ui-clickable`.
- `ui-r-xxs` … `ui-r-2xl`, `ui-r-pill`, `ui-r-round`, `ui-r-card`: fixed radius.
  These are `!important`, because they replaced inline styles that used to beat
  class rules.
- `ui-border`, `ui-sep-t/b/l/r` (+ `ui-sep--dashed`): 1px `var(--border)` lines.

## Per-component CSS Modules

One-off styles for a single component live in `Component.module.css` next to
it (`import css from './Component.module.css'`, then `className={css.x}`).
Don't declare another `css` variable in that file; a test enforces this.
Values set at runtime go in as CSS variables on one root element, e.g. the
public menu templates' `themeVars()`, and the module reads them with `var()`. Use
`data-` attributes for states (`data-paid`, `data-active`) and style them with
`.x[data-paid]`, instead of conditional inline styles. To beat an App.css rule
that targets the element by tag, scope the module selector under the global
parent: `:global(.checkout-actions) .chargeBtn`.

## Rules for new UI

1. Use `ui-` classes and tokens, and a `--z-*` layer token instead of a raw
   `z-index` number above 100. Don't write inline `borderRadius` or
   `border: '1px solid var(--border)'`.
2. Keep borders at 1px. For emphasis, use `--stroke-accent` or colour, not
   width.
3. Inline `style` is only for values known at runtime (positions, user
   colours, computed sizes), passed as CSS variables where possible
   (`style={{ '--tone': color }}`). Layout goes through `ui-flex`/`ui-gap-*`
   etc., everything else through a CSS Module.
4. Out of scope: the Konva editors (`menuCanvas`, `floor`), icon stroke widths,
   and the receipt image components (`TicketImage`, `FlyingReceipt`).

## Guardrails

- **Lint:** `npm run lint` warns on a static literal in `style={{}}`
  (`no-restricted-syntax` in `eslint.config.js`). Runtime values and CSS
  variables aren't flagged; the out-of-scope files above are excluded.
- **Ratchet:** `src/tests/inlineStyles.test.js` fails if any area has more
  `style={{` blocks than `src/tests/inlineStyles.baseline.json`. After removing
  some, lower the baseline with `node tools/style-report.mjs --write-baseline`.
- **Module refs:** `src/tests/cssModuleRefs.test.js` fails if a local variable
  shadows a CSS Module import.

## Not done yet

- About 190 static inline styles remain (the lint warnings), mostly mixed with
  runtime values in the same object.
- At 6 to 12px, squircles read almost square. The softness can be tuned by
  raising those tokens.
