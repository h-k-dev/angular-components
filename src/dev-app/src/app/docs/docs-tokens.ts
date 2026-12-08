// Globals
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// App
import { DocsTokenGroup } from './docs';

/** Groups of custom properties, a table each: name, what it falls back to, what it is for. */
@Component({
  selector: 'dev-docs-tokens',
  templateUrl: './docs-tokens.html',
  styleUrl: './docs-tokens.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsTokens {
  readonly groups = input.required<DocsTokenGroup[]>();
}
