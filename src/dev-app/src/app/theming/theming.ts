// Globals
import { ChangeDetectionStrategy, Component } from '@angular/core';

// App
import { SYSTEM_TOKEN_GROUPS } from '../docs/docs';
import { DocsTokens } from '../docs/docs-tokens';
import { Snippet } from '../docs/snippet';

/** The system tokens: what the whole app sets once, and every component reads. */
@Component({
  selector: 'dev-theming',
  imports: [
    // App
    DocsTokens,
    Snippet,
  ],
  templateUrl: './theming.html',
  styleUrls: ['../docs/docs.scss', './theming.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Theming {
  protected readonly groups = SYSTEM_TOKEN_GROUPS;

  protected readonly example = `/* Once, for the whole app. */
:root {
  --ac-sys-primary: #7c3aed;
  --ac-sys-radius: 0.5rem;
  --ac-sys-spacing: 0.25rem;
}`;
}
