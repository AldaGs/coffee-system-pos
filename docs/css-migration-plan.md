# Plan: from inline styles to CSS

Status: **approved** (2026-12-04). All phases (0–6) done. Decisions are recorded at the end. Follows the UI shape work in
[`ui-system.md`](ui-system.md), which moved corners and borders into
[`src/styles/ui.css`](../src/styles/ui.css). This plan does the same for
everything else.

## Why

Inline `style={{}}` can't do `:hover`, `:focus-visible`, media queries, dark-mode
overrides or transitions between states. It also repeats the same values
hundreds of times with small drift. Moving to CSS gives us:

- **One place to change the look.** Type scale, spacing and colors become
  tokens, so a redesign is a token edit, not a 3,600-site hunt.
- **States and breakpoints.** Hover, focus, active, disabled and responsive
  rules live next to the element they style.
- **Consistency.** Today there are 25+ font sizes and 20 gap values. A scale
  brings that down to about 7 of each.

## Goals

1. Static styling lives in CSS. Inline `style` is only for values known at
   runtime (positions, user colors, computed sizes), and those go in as CSS
   variables where possible (`style={{ '--tone': color }}`).
2. Tokens for type, weight, spacing, shadows and z-index, alongside the
   existing radius, stroke and tone tokens.
3. No visual change except deliberate scale snapping, which is called out per
   phase.
4. A guardrail so inline styles can't grow back.

## Inventory (2026-12-04)

Measured with an AST pass over `src/**/*.jsx`:

| | Count |
|---|---|
| `style={{}}` blocks | 3,614 |
| Style properties | 13,882 |
| Properties with a runtime value | 581 (4%) |
| Blocks that are fully static | 3,103 (86%) |
| Static blocks that repeat 3+ times verbatim | 1,350 |

By kind of property:

| Kind | Props | Examples |
|---|---|---|
| Layout | 4,037 | `display: flex` ×1,081, `alignItems: center` ×604, `flexDirection: column` ×294 |
| Color | 2,822 | `color: var(--text-main)` ×483, `var(--text-muted)` ×475 |
| Typography | 2,624 | `fontWeight: bold` ×399; font sizes `0.85rem` ×169, `0.9rem` ×127, `1.2rem` ×105, `1.1rem` ×102, `0.8rem` ×100… |
| Spacing | 2,035 | gaps `8px` ×352, `10px` ×184, `12px` ×137, `6px` ×126 |
| Sizing | 858 | `width: 100%` ×166, `flex: 1` ×163 |
| Position/interaction | 793 | `cursor: pointer` ×363 |
| Border | 611 | mostly conditional colors now |

By area: admin 2,233 · register 397 · shared/other 389 · public 363 · canvas 232.

Top files: AnalyticsTab 142, MenuEditorTab 127, DiscountsTab 123,
RecipeBuilderTab 122, VendorsTab 111, LoyaltyTab 107, PublicCFDI 103,
OnlineOrdersTab 86, ModifierLibraryTab 81, ReceiptSettingsTab 80,
RecipeCostCalculator 76, CheckoutModal 72.

Most repeated whole objects are things like "muted label" (`color: muted;
display: block; fontSize: .85rem; fontWeight: bold; marginBottom: 6px`, ×23),
vertical stacks (`flex column gap 8px`, ×87) and centered rows. These are the
primitives the plan starts with.

CSS today: `App.css` 1,642 lines (mostly register), `index.css` 124,
`styles/ui.css` 262.

## Approach

**Plain CSS, no new dependency.** Three layers:

1. **Tokens** (`styles/tokens.css`): every value lives here.
2. **Global `ui-` classes** (`styles/primitives.css`, `styles/components.css`):
   layout primitives, text styles and the existing components. They're used
   across screens, so they're global and prefixed `ui-`.
3. **Per-screen CSS Modules** (`Foo.module.css` next to `Foo.jsx`): the
   one-off structure of a single screen. Vite supports these natively, and the
   Arc components already use them. Being scoped, they can't collide with
   anything else, which avoids repeating `App.css`'s naming sprawl.

Rules for what stays inline:
- Runtime values: put them in a CSS variable and read it in CSS
  (`style={{ '--x': pct + '%' }}`).
- Boolean or enum states: class or `data-` attribute (`data-active`,
  `data-status="ready"`), not a conditional style.
- Canvas (Konva) props aren't CSS and stay as they are.

Tailwind and CSS-in-JS were ruled out: both add a dependency, and Tailwind would
just move the inline sprawl into class strings.

## Phases

Each phase lands as its own commit(s) on main with build, tests and a visual
check. Phases 3 to 5 are split into one commit per screen or per few files.

### Phase 0: Enablers

- **Demo store for visual checks.** A dev-only seed that creates a local store
  with sample menu, tickets, orders and settings, so register and admin screens
  can be screenshotted before and after each change. This was the blind spot of
  the shape migration.
- **Style report script** (`tools/style-report.mjs`): the AST profile behind
  the inventory above, so progress is measurable per phase.
- **Ratchet test** (`src/tests/inlineStyles.test.js`): counts `style={{}}`
  blocks per area against a checked-in baseline and fails if any area goes up.
  Each phase lowers the baseline.

Done when: a demo store loads in the preview, and the report and ratchet run in
`npm test`.

**Done (2026-12-04).**
- **Demo store:** `/?demo` seeds a local store and unlocks it for the tab;
  `/?demo=reset` wipes and reseeds. It includes 4 categories, 15 items with
  modifiers, a discount, 2 cashiers, 2 open tickets and 15 days of sales.
  Fixture and PINs are in `src/dev/demoFixture.js`, the seed in
  `src/dev/demoStore.js`. The import sits behind an inline
  `import.meta.env.DEV` check, so the production build has no trace of it
  (verified).
- **Report:** `node tools/style-report.mjs` (`--repeats`, `--write-baseline`).
  The area rules live in `tools/styleAreas.js`, shared with the test.
- **Ratchet:** `src/tests/inlineStyles.test.js` against
  `src/tests/inlineStyles.baseline.json`. Starting baseline: admin 2,233,
  public 439, register 397, shared 313, canvas 232.
- `@babel/parser` is now a declared devDependency. It was already installed
  through Vite's React plugin.

### Phase 1: Tokens and file split

- Split `ui.css` into `styles/tokens.css`, `styles/primitives.css` and
  `styles/components.css`, keeping each file under about 400 lines.
- Add tokens:
  - **Type:** `--fs-xs` .75, `--fs-sm` .85, `--fs-md` 1, `--fs-lg` 1.2,
    `--fs-xl` 1.5, `--fs-2xl` 2, `--fs-3xl` 2.5rem.
  - **Weights:** `--fw-regular` 400, `--fw-bold` 700, `--fw-heavy` 800
    (900 folds into 800).
  - **Spacing:** `--sp-1` 4, `--sp-2` 6, `--sp-3` 8, `--sp-4` 12, `--sp-5` 16,
    `--sp-6` 20, `--sp-7` 24, `--sp-8` 32px.
  - **Other:** shadows (`--shadow-card`, `--shadow-modal`, `--shadow-pop`) and
    z-index layers (`--z-fab`, `--z-overlay`, `--z-toast`), replacing the
    magic numbers 900, 1000, 1100, 2000, 9999 and 10000.

Done when: no visual change, and the build and tests pass.

**Done (2026-12-04).** `ui.css` now only imports `tokens.css`,
`components.css` and `primitives.css`. A script confirmed the split kept every
selector and declaration. Type, weight, spacing, `--shadow-pop` and 16 z-index
layers were added; the layer values equal the old numbers, so stacking is
unchanged. 60 z-index literals from 900 up (CSS and inline, including the
canvas editor and Arc) now use `--z-*`, and the 11 copies of the admin card
shadow use `--shadow-card`. The type and spacing tokens aren't used yet;
Phase 2 adopts them. Checked on the demo store: register checkout modal and
admin Analytics.

### Phase 2: Primitives by codemod

Extend the existing AST codemod to swap exact property combinations for
classes. It stays mechanical, so it can run across the whole tree:

| Class | Replaces |
|---|---|
| `ui-stack` (+ `--gap`) | `display: flex; flexDirection: column; gap: N` |
| `ui-row` (+ `--gap`, `ui-row--wrap`) | `display: flex; alignItems: center; gap: N` |
| `ui-spread` | `display: flex; justifyContent: space-between` (+ `alignItems`) |
| `ui-grid` (+ `--cols`/`--min`) | the `repeat(auto-fit, minmax(...))` grids |
| `ui-grow`, `ui-shrink-0` | `flex: 1; minWidth: 0`, `flexShrink: 0` |
| `ui-text-muted`, `ui-text-main`, `ui-text-brand` | the bare color objects (×95, ×56…) |
| `ui-label` | the muted bold small label (×23 verbatim, many near-misses) |
| `ui-title`, `ui-section-title`, `ui-stat` | card titles, uppercase section headers, big numbers |
| `ui-code` | `monospace` inline code chips |
| `ui-clickable` | `cursor: pointer` on non-buttons |

Gaps and font sizes snap to the Phase 1 scale here, for example 10px → 12
and 0.82rem → 0.85. This is the one deliberate visual change, and it gets
reviewed with before/after screenshots from the demo store.

Expected: roughly 40–50% of static properties gone, with no hand edits.

Done when: the ratchet baseline is lowered and the screenshots are reviewed.

**Done (2026-12-04).** An AST codemod moved 6,175 static properties (44% of
13,882) into 5,239 primitive classes across 123 files. 639 style blocks
disappeared entirely: 3,614 → 2,975. It skipped the canvas editors, the
receipt-image components, non-DOM elements, and style objects that spread in
a caller's style.

- **Classes used:** `ui-flex`, `ui-stack`, `ui-row`, `ui-center`,
  `ui-spread`, `ui-wrap`, `ui-flex-1`, `ui-grow`, `ui-shrink-0`,
  `ui-gap-1…8`, `ui-text-main/muted/brand`, `ui-fs-xs…3xl`,
  `ui-fw-regular/bold/heavy`, `ui-clickable`.
- **`!important`:** like the radius utilities, these replace inline styles,
  so they must beat class rules the way inline did. `!important` rules in
  `App.css` load later and still win, as before.
- **Snapping:**
  - gaps snap to the nearest step, ties going up (10 → 12, 14 → 16);
  - font sizes snap to the nearest step (.8/.9 → .85, 1.1 → 1.2, 1.3 → 1.2,
    1.8 → 2); sizes above 2.5rem stay inline;
  - weight 600 → bold, 900 → heavy (800), 500 → regular.
- **Not done here:** the composite text classes from the table above
  (`ui-label`, `ui-title`, `ui-section-title`, `ui-stat`, `ui-code`) and
  `ui-grid`. Those combinations now show up as primitive class sets, and
  Phases 3–5 turn them into named classes per screen where they repeat.
- **Checked:** before/after on the demo store (register, checkout modal, lock
  screen, admin Analytics, Menu, Modifiers). The only visible differences are
  the snapping ones: small button text slightly larger, a few gaps 2px wider.
- **Ratchet:** admin 1,741, public 393, register 333, shared 276, canvas 232.

### Phase 3: Register

- Fold the register parts of `App.css` and the remaining inline styles into
  `Register.module.css` plus one module per register component.
- Turn conditional styles into `data-` attributes and classes, e.g.
  `CheckoutModal`'s split-mode buttons, ticket line states and floor-table
  status.
- Remove dead `App.css` rules (check each selector is still used).

Done when: register components have only runtime inline values, and `App.css`
keeps only truly global rules or is gone.

**Done (2026-12-04).**
- **Modules:** a codemod moved 493 static properties from 21 register files
  into 19 `Component.module.css` files. Identical style objects share a class.
  Each class is named from the translation key the element shows
  (`.cashReceived`) or from its role plus the first key inside
  (`.insetCashToCharge`). Margins and paddings that sit on the scale use
  `--sp-*`.
- **Elements that also had an App.css class** (`modal-content`, `total-row`,
  the checkout buttons) were done by hand:
  - Five modals moved from `modal-overlay/modal-content` to
    `ui-overlay/ui-modal`, a small visual change: the concentric corners and
    max-height of the other modals.
  - Checkout buttons use `:global(.checkout-actions) .x`, so they still beat
    App.css's mobile `.checkout-actions button` rule, as inline did.
- **Conditional styles are now `data-` attributes:** paid lines and products,
  the subtotal with a discount, the paid-online charge button, the active
  floor zone and the saving expense button.
- **Still inline in the register (5):** the boot background color,
  floor-table position and size, legend colors, and the `HoldToConfirm`
  component's style prop (Arc, not a DOM element). The receipt images stay out
  of scope (34).
- **App.css:** 30 rules for 17 classes nothing references were removed
  (menu-item-btn, ticket-header, cancel-btn, recipe-calc-row…).
  - **Deviation:** the plan said to move the register parts of App.css into
    modules. They're already global CSS, and moving them would mean renaming
    every class use for no gain in control, so they stay. Pre-existing:
    `.lock-btn` has an invalid `padding: '10px 16px'` (quoted), which browsers
    ignore.
- **Bug fixed:** my Phase 2a register pass had given the loyalty phone input
  two `className` attributes, so the error-shake never showed. Fixed, and
  `src/tests/jsxAttributes.test.js` now fails on any repeated JSX attribute.
- **Checked on the demo store:** register, checkout (including by-product mode
  and a paid row), the ticket's paid line, the options sheet, the discount PIN
  and sheet, and the totals with a 10% discount.
- **Ratchet:** register 333 → 39.

### Phase 4: Admin, one tab per commit

Order by inline count: Analytics, MenuEditor, Discounts, RecipeBuilder,
Vendors, Loyalty, OnlineOrders, ModifierLibrary, ReceiptSettings, then
`inventory/`, `cfdi/`, `orders/`, `settings/`, `menus/` and `shell/`.

Per tab:
- Shared style constants (`inputStyle`, `card`, `btn`, `sectionStyle`, about
  25 in total) become `ui-` classes or module classes.
- The repeated admin section header and card title pattern becomes
  `ui-section-title` / `ui-title`.
- What's left goes into `TabName.module.css`.

Done when: every admin file has only runtime inline values.

**Done (2026-12-04), as codemod passes rather than one tab per commit.** Every
pass is mechanical, so one reviewed commit was clearer than about 60
near-identical ones.

| Pass | Moved | Into |
|---|---|---|
| Static props → `Component.module.css` (the Phase 3 codemod) | 3,454 props | 62 new module files |
| File-local style constants (`const card = {…}` used only as a DOM style) | 76 constants | module classes; constant deleted |
| `menus/menuShared.js` exported style objects | 9 constants, 6 importers | shared `menus/menuShared.module.css` (`import ms …`) |
| Elements that also carry an App.css class | 177 props | module classes |
| Literal ternaries `c ? 'a' : 'b'` and `` `1px solid ${c ? a : b}` `` | 210 props | class pairs toggled in `className` (`xOn` / `xOff`) |
| Statics next to conditional spreads, or with a `className` variable | 165 props | module classes |

**Guards that kept behavior the same:**
- A property stays inline if App.css has a more specific, non-`!important`
  rule for it on the element's class. The pairs were computed from App.css and
  index.css.
- A static is moved only if no earlier spread could set the same key.
- A constant converts only when every reference is a DOM `style`, with
  leading or non-overlapping spreads.

**Results:**
- Admin `style={{}}`: 1,741 → 100. `style={constant}`: 223 → 26.
- What's left is runtime values (widths from data, user colors, chart
  geometry), objects with spreads whose keys aren't known, App.css-shadowed
  properties, and `VendorStatement`'s printable statement, whose colors come
  from JS constants.

**Checked on the demo store:** Analytics, Menu, Ticket Settings and General
match the earlier screenshots.

**Found, not caused here:** Ticket History rows are 162px tall (the actions
cell wraps its 4 buttons), so the table is about 29,000px tall. The preview's
screenshot can't paint it and shows a blank box, though the rows are there
and clickable. It's identical with this phase stashed, so it predates the
migration.

### Phase 5: Public and shared pages

PublicCFDI, RecipeCostCalculator, publicMenu, publicOrder, setup, the auth
gate, the landing page and shared dialogs.

Public menu templates have theme-driven colors and fonts. Those become CSS
variables set once on the template root, not per element.

Done when: same bar as Phase 4.

**Done (2026-12-04).** Same codemod passes as Phase 4 over the 48 remaining
files, plus:

- **Shared style exports:** `publicMenu/shared.js` and `publicOrder/shared.js`
  became `shared.module.css` (imported as `menuCss` / `orderCss`). The setup
  `styles` map and SupabaseGuide's local `styles` map became modules as well
  (`setupCss` / `guideCss`).
- **`SETUP_CSS`**, a global stylesheet kept as a JS string and injected with
  `<style>`, is now `setup/setup.css`.
- **Public menu templates:** each theme sets CSS variables once on the
  template root (`themeVars()`: `--t-bg/text/accent/font`,
  `--d-pad/gap/section`, `--thumb`), and `templates.module.css` reads them.
  The hex-alpha tints became `color-mix()`.
- **Bug fixed (it affected Phases 3–4 too):**
  - The codemods imported each module as `s`. In 14 files a local `s`
    (`.map(s => …)`, `const s = …`, destructured props) shadowed it, so 152
    `className={s.x}` read the wrong object and those styles silently didn't
    apply. 3 of those files were admin files in the Phase 4 commit.
  - Every module import is now named `css`, and all 3,268 references were
    repointed.
  - `src/tests/cssModuleRefs.test.js` fails if a file declares a variable with
    the same name as a CSS Module import. It catches the Phase 4 `HelpTab.jsx`.
- **Bug caught before commit:** the shared-export pass deleted `pageStyle` and
  `srOnly` while `publicOrder/ui.jsx` still used them inside conditional
  styles. That was fixed by hand; the build would have failed.
- **Results:** public `style={{}}` 393 → 49, shared 269 → 36. Overall 3,614 →
  456 blocks, 232 of them in the out-of-scope canvas editors.
- **Checked:** calculator (with the example loaded), CFDI and menu error
  states, upgrade guide, enroll card, register checkout and admin, all the
  same as before. The public menu, order and CFDI form need cloud data, so
  only their error states were compared. The setup wizard wasn't reachable
  with the local demo store.

### Phase 6: Guardrail and docs

- ESLint core rule `no-restricted-syntax` (no new dependency) warns on static
  literals inside `style={{}}`. It doesn't flag runtime values or CSS variables.
- Keep the ratchet at its final baseline.
- Update `ui-system.md` (it becomes "UI styling") and the README contributing
  rule.

Done: the lint rule flags 193 remaining static styles as warnings; canvas and
receipt files are excluded. Baseline unchanged (admin 100, canvas 232, public
49, register 39, shared 36).

## Out of scope

- Konva canvas editors (`menuCanvas`, `floor`): canvas props, not CSS.
- Receipt image components (`TicketImage`, `FlyingReceipt`) and share-card
  renders, which `html-to-image` snapshots. Their classes would work too, but
  they're low value and high risk.
- `api/` HTML emails, which need inline styles for email clients.

## Risks

| Risk | Mitigation |
|---|---|
| Cascade order. `ui-` (global) loads before `index.css`/`App.css`, and modules load later. | Modules for one-offs only; `ui-` stays low-specificity; radius utilities already `!important` |
| Visual drift from snapping to the scales | Only in Phase 2, reviewed with demo-store screenshots |
| Conditional styles lost in conversion | Codemod skips any object with runtime values; those are done by hand with `data-` attributes |
| Big diffs hide mistakes | One screen per commit, ratchet numbers in each commit message |
| No way to see admin/register screens | Phase 0 demo store |

## Decisions (2026-12-04)

1. **One-off styles go in CSS Modules** (`Foo.module.css` next to the
   component). Global `ui-` classes are reserved for primitives and shared
   components.
2. **Values snap to the token scales** in Phase 2, reviewed with before/after
   screenshots.
3. **A dev-only demo store seed is built first** (Phase 0), so every later
   phase can be checked visually.
