# angular-components

shadcn/ui components, built the Angular way: directives and attribute selectors instead of
wrapper components, an API shaped like Angular Material, and no Tailwind.

## Layout

```
src/
  components/            the published package, @h-k-dev/angular-components
    core/                style loader, plus Sass shared by every component
      tokens/_sys.scss   system token chain (sys(), sys-alpha())
      style/             shared Sass mixins (focus ring, icon sizing)
    button/              one folder = one entry point (@h-k-dev/angular-components/button)
    input/
    form-field/
    listbox/
    select/
    styles/_reset.scss   optional global reset an app can @use; shipped as Sass
  dev-app/               demo app, compiles the components straight from source
```

Each component is its own entry point, listed under `exports` in
`src/components/package.json`, so apps only bundle what they import.

## Styling rules

- No utility classes. Each component owns one stylesheet, so its CSS ships once and only when
  the component is used. A directive that needs CSS (`acInput`) keeps it in a template-less
  component and attaches it with `loadStyles()` from `core`.
- A component never re-declares another one's styles. Containers adjust their children with
  rules scoped under the container class, and change behaviour through DI (a form field
  provides `AC_BUTTON_CONFIG` so the buttons inside default to ghost / xs / `type="button"`).
- Shared styling lives in Sass mixins and functions under `core/`. They emit nothing by
  themselves, so sharing never duplicates CSS.
- Every themable value goes through `sys.sys(<token>)`, which compiles to
  `var(--ac-sys-<token>, var(--mat-sys-<material token>, <hardcoded fallback>))`.
  Components work unthemed, follow an Angular Material theme if present, and can be overridden
  with `--ac-sys-*` on any ancestor.

## Theming

Nothing has to be declared globally: every value a component reads carries its own fallback.
To theme an app, set `--ac-sys-*` custom properties on `:root` (or on any subtree).

Four base tokens drive everything that is not a colour, the way Tailwind's `--spacing` and
shadcn's `--radius` do:

| Token               | Default                        | Drives                                   |
| ------------------- | ------------------------------ | ---------------------------------------- |
| `--ac-sys-spacing`  | `0.25rem`                      | every height, padding, gap, icon size    |
| `--ac-sys-radius`   | `0.625rem`                     | `radius-sm/md/lg/xl` = base -4/-2/0/+4px |
| `--ac-sys-duration` | `150ms`                        | every transition                         |
| `--ac-sys-easing`   | `cubic-bezier(0.4, 0, 0.2, 1)` | every transition                         |

```css
:root {
  --ac-sys-radius: 0.375rem;
  --ac-sys-spacing: 0.22rem;
  --ac-sys-primary: #4f46e5;
}
```

Lookup order for a derived token such as the medium radius: `--ac-sys-radius-md`, then
`--mat-sys-corner-small`, then `calc(var(--ac-sys-radius, 0.625rem) - 2px)`. In component Sass
use `sys.sys(<token>)`, `sys.space(<n>)` and `motion.transition(<properties>)`; never a raw
length or duration.

### Corners

Buttons, inputs and form fields use a squircle where the browser supports `corner-shape`, and
an ordinary rounded corner elsewhere.

- The shape is a superellipse exponent: `2` is a squircle (the default), `1` is round.
- A squircle cuts less of the corner than a circle of the same radius, so where it is supported
  the default radius is scaled up with the shape (by the golden ratio, x1.618, at `2`; x1 at `1`). Unsupported browsers
  keep the unscaled radius.
- Component knobs are the strongest thing in the chain and are used as is, never scaled.

```css
.pill {
  --ac-button-radius: var(--mat-sys-corner-full);
  --ac-button-corner-shape: 1;
}
```

| Knob                                                        | Scope       |
| ----------------------------------------------------------- | ----------- |
| `--ac-button-radius`, `--ac-button-corner-shape`            | buttons     |
| `--ac-button-press-offset` (1px; `0` turns the press off)   | buttons     |
| `--ac-input-radius`, `--ac-input-corner-shape`              | inputs      |
| `--ac-form-field-radius`, `--ac-form-field-corner-shape`    | form fields |
| `--ac-select-radius`, `--ac-select-popup-radius`            | selects     |
| `--ac-option-radius`                                        | options     |
| `--ac-sys-corner-shape` (`2`; set `1` for round everywhere) | everything  |

### Direction

Only logical properties: `padding-inline`, `margin-inline-start`, `padding-block-start`,
`inline-size`, `block-size`, never `left` / `right` / `top` / `bottom` / `width` / `height`.
Components mirror in RTL with no extra rules.

### State styling

State is styled from the attribute that announces it, not from a parallel class: `:disabled`,
`[aria-disabled='true']`, `[aria-invalid='true']`, `[aria-busy='true']`. Classes are only used
for things with no semantic attribute (variant, size, prefix / suffix placement).

### Optional reset

The components need no global reset: each one sets its own `box-sizing`. For the rest of an app
there is a small one to opt into, in the spirit of the Preflight that shadcn's components rely
on. It sets `box-sizing: border-box` on everything, removes default margins, makes form controls
inherit the font and keeps images inside their container:

```scss
@use '@h-k-dev/angular-components/styles/reset';
```

Element selectors only, so any class, Angular Material's included, wins over it.

## Commands

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `npm start`            | Serve the dev app                         |
| `npm run build`        | Build the library into `dist/components`  |
| `npm test`             | Run the library's unit tests (watch mode) |
| `npm run test:ci`      | Run them once, as CI does                 |
| `npm run test:dev-app` | Run the dev app's unit tests (watch mode) |
| `npm run imports`      | Put every file's imports in their blocks  |

## Releasing

Releases are automatic and driven by commit messages
([Conventional Commits](https://www.conventionalcommits.org)): `fix:` cuts a patch, `feat:` a
minor, a `BREAKING CHANGE:` footer a major. Other types (`chore:`, `docs:`, `refactor:`) release
nothing.

| Branch        | On push                                                                   |
| ------------- | ------------------------------------------------------------------------- |
| `development` | format check, tests, build                                                |
| `beta`        | the same, then a prerelease (`x.y.z-beta.n`, dist-tag `beta`)             |
| `main`        | the same, then a release (dist-tag `latest`) and the demo to GitHub Pages |

Each release goes to npm (OIDC Trusted Publishing, no token) and to GitHub Packages, and gets a
git tag and GitHub release. The version in `src/components/package.json` is a placeholder;
semantic-release writes the real one into `dist/` at publish time.

## Button

```html
<button acButton>Save</button> <a acButton variant="outline" size="sm" href="/docs">Docs</a>
```

`variant`: `default` `secondary` `outline` `ghost` `destructive` `link`.
`size`: `xs` (24px) `sm` (28px) `default` (32px) `lg` (36px), plus `icon-xs` `icon-sm` `icon`
`icon-lg` at the same heights.
Provide `AC_BUTTON_CONFIG` to change the defaults for a subtree.

The label's text box is trimmed to the letters (`text-box: trim-both cap alphabetic`), so it is
optically centred in any font. Icons from the common sets are recognised and placed before the
label; add `acButtonIconEnd` to an icon that belongs after it, and `acButtonIcon` to an icon
element the button does not recognise. Inside a form field the label is not trimmed, so it
shares a baseline with the input's text (which CSS cannot trim).

Accessibility follows Angular Material's button. `disabled` sets the native attribute on a
`<button>`; on an `<a>` it sets `aria-disabled="true"`, `tabindex="-1"` and swallows clicks.
`disabledInteractive` keeps a disabled button focusable and hoverable (`aria-disabled` instead of
`disabled`) so a tooltip can explain it. `aria-label` and the rest are plain attributes you set yourself.

Progress uses the same names as Material's button, so the markup moves between the two
unchanged. `[showProgress]` swaps the content for the element carrying `progressIndicator`; the
button keeps its size, sets `aria-busy="true"`, stays focusable and ignores activation, so a
form cannot be submitted twice. With a signal form:

```html
<form [formRoot]="form">
  <button acButton type="submit" [showProgress]="form().submitting()">
    Save
    <mat-spinner progressIndicator diameter="16" />
  </button>
</form>
```

A Material spinner takes the button's text colour. Give it the button's icon size as
`diameter`: 16 by default, 12 in `xs` buttons and inside a form field.

## Input

```html
<input acInput placeholder="Email" /> <textarea acInput></textarea>
```

## Form field

```html
<ac-form-field>
  <span acPrefix>$</span>
  <input acInput placeholder="0.00" />
  <button acSuffix acButton>Pay</button>
</ac-form-field>
```

- The control is an `acInput`; use `acFormFieldControl` on a custom control instead.
- Buttons are plain `acButton`s; inside a group they default to ghost / xs.
- `acPrefix` / `acSuffix` go directly on whatever sits before or after the control (text, an
  icon, a button, or a wrapper holding several things). No wrapper element is needed.
- Add `block` (`<div acSuffix block>`) for a full-width row above or below the control.
- `ac-form-field` also works as an attribute (`<div acFormField>`).

## Select

```html
<button acSelect #select="acSelect">
  <span acSelectValue placeholder="Pick a fruit"></span>
</button>
<div acSelectPopup [select]="select">
  <div acListbox [(value)]="fruit">
    <div acOption value="apple">Apple</div>
    <div acOption value="banana">Banana</div>
  </div>
</div>
```

- The API follows `@angular/aria`: `acSelect` is its `ngCombobox` on a button, `acSelectPopup`
  its `ngComboboxPopup`, `acListbox` and `acOption` its `ngListbox` and `ngOption`. One option
  is selected at a time, so `value` is that option's value, not Aria's list.
- No overlay library: the popup is a native `popover`, placed against the trigger by CSS
  anchor positioning. A browser without anchor positioning shows it in the middle of the
  window.
- Like a native select, the popup opens over the trigger with the selected option where the
  value was, and appears and goes without a transition. Where the window has no room for that
  it drops below or above; `[alignItemWithTrigger]="false"` makes it always drop.
- Picking an option closes the popup. `[(expanded)]` on the trigger reads and sets the state.
- `acSelectValue` shows the selected label (an option's `label`, or its text). Leave it out to
  write the trigger's content yourself.
- `acOptionGroup`, `acOptionGroupLabel` and `acListboxSeparator` structure a long list.
- `acListbox` also works on its own, outside a select, as a tab stop.

### Icons

Any icon set works as a prefix, suffix or button content, with no adapter:

```html
<mat-icon acPrefix fontSet="material-symbols-outlined">search</mat-icon>
<span acPrefix class="material-symbols-outlined">search</span>
<svg acPrefix lucideSearch />
<ng-icon acPrefix name="lucideSearch" />
```

SVG icons are sized with `width`/`height` at zero specificity (your own class wins); font icons
such as `mat-icon` are sized with `font-size`. Both follow `--ac-form-field-icon-size` (1rem)
and, inside small buttons, `--ac-button-icon-size`. The library has no
dependency on `@angular/material`.
