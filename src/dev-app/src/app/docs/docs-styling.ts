// Globals
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

// App
import { ComponentDocs } from './docs';
import { DocsTokens } from './docs-tokens';
import { Snippet } from './snippet';

/** The Styling tab: how to override, then the custom properties the component reads on its own. */
@Component({
  selector: 'dev-docs-styling',
  imports: [
    // Globals
    RouterLink,

    // App
    DocsTokens,
    Snippet,
  ],
  templateUrl: './docs-styling.html',
  styleUrl: './docs-styling.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsStyling {
  readonly docs = input.required<ComponentDocs>();
  readonly name = input.required<string>();
}
