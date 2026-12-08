// Globals
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// App
import { ComponentDocs, DocsEntryPoint } from './docs';
import { Snippet } from './snippet';

/** The API tab: each import path, then what it exports. */
@Component({
  selector: 'dev-docs-api',
  imports: [
    // Globals
    NgTemplateOutlet,

    // App
    Snippet,
  ],
  templateUrl: './docs-api.html',
  styleUrl: './docs-api.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsApi {
  readonly docs = input.required<ComponentDocs>();
  readonly name = input.required<string>();

  /** The import statement for everything an entry point exports. */
  protected statement(entry: DocsEntryPoint) {
    const names = entry.symbols.map((symbol) => symbol.name).join(', ');
    return `import { ${names} } from '${entry.importPath}';`;
  }
}
