// Globals
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// App
import { highlight } from './highlight';

/** A block of code written in the docs themselves, highlighted like the examples' code. */
@Component({
  selector: 'dev-snippet',
  template: `
    @if (html(); as highlighted) {
      <div [innerHTML]="highlighted"></div>
    } @else {
      <pre><code>{{ code() }}</code></pre>
    }
  `,
  styleUrl: './snippet.scss',
  // The highlighted markup arrives as HTML, outside any scoped style's reach.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Snippet {
  readonly code = input.required<string>();
  readonly lang = input('angular-ts');

  /** Plain until the highlighter has it, so the block is there and sized from the start. */
  protected readonly html = signal<SafeHtml | null>(null);

  constructor() {
    const sanitizer = inject(DomSanitizer);

    effect(async () => {
      const html = await highlight(this.code(), this.lang());
      // Trusted: generated here by Shiki from the docs' own text.
      this.html.set(sanitizer.bypassSecurityTrustHtml(html));
    });
  }
}
