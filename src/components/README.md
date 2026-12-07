# @h-k-dev/angular-components

shadcn/ui components built the Angular way: directives and attribute selectors, an API shaped
like Angular Material, and no Tailwind. Every value is themable through `--ac-sys-*` custom
properties and falls back to an Angular Material theme, then to shadcn's neutral defaults.

```sh
npm install @h-k-dev/angular-components
```

```ts
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcInput } from '@h-k-dev/angular-components/input';
import { AcInputGroup, AcPrefix, AcSuffix } from '@h-k-dev/angular-components/input-group';
```

```html
<ac-input-group>
  <span acPrefix>$</span>
  <input acInput placeholder="0.00" />
  <button acSuffix acButton>Pay</button>
</ac-input-group>
```

Documentation and source: https://github.com/h-k-dev/angular-components
