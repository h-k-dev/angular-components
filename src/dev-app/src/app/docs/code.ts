// Globals
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Angular Components
import { AcButton } from '@h-k-dev/angular-components/button';

// App
import { Highlighter } from './highlighter';

/** Each source file is read once, however many panels show it. */
const SOURCES = new Map<string, Promise<string>>();

const LANGUAGES = [
  { extension: '.html', label: 'HTML', lang: 'angular-html' },
  { extension: '.ts', label: 'TypeScript', lang: 'angular-ts' },
];

let count = 0;

async function read(file: string) {
  const response = await fetch(`source/${file}`);
  return response.ok ? await response.text() : `// failed to load (${response.status})`;
}

/** The markup inside the preview box that follows the example's heading, dedented. */
function snippet(template: string, example: string) {
  const preview = '<div class="preview">\n';
  const heading = template.indexOf(`<h2>${example}</h2>`);
  const start = template.indexOf(preview, heading) + preview.length;
  const end = template.indexOf('\n  </div>', start);
  if (heading < 0 || end < 0) return template;

  return template
    .slice(start, end)
    .split('\n')
    .map((line) => line.replace(/^ {4}/, ''))
    .join('\n');
}

/**
 * The code of one example, folded away under its preview. It comes from the app's real source,
 * which the build copies to `source/`, so what is shown is what runs: either one example cut
 * from a demo's template ({@link source} and {@link example}), or the whole files of an example
 * that is a component of its own ({@link files}), a tab each. Shiki, loaded with the first
 * panel opened, highlights it.
 */
@Component({
  selector: 'dev-code',
  imports: [
    // Angular Components
    AcButton,
  ],
  templateUrl: './code.html',
  styleUrl: './code.scss',
  // The highlighted markup arrives as HTML, outside any scoped style's reach.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Code {
  /** A demo template, relative to the app folder, to cut {@link example} from. */
  readonly source = input<string>();
  /** The heading of the example to show from {@link source}. */
  readonly example = input<string>();
  /** Whole files to show instead, relative to the app folder. */
  readonly files = input<string[]>();
  /** What the example is called, where {@link example} does not say: with {@link files}. */
  readonly title = input<string>();

  protected readonly tabs = computed(() =>
    (this.files() ?? [this.source() ?? '']).map((file) => ({
      file,
      ...(LANGUAGES.find((language) => file.endsWith(language.extension)) ?? LANGUAGES[0]),
    })),
  );

  protected readonly open = signal(false);

  /**
   * Which example the button is for, for whoever hears the buttons out of context: a page has
   * one per example, all reading the same. Begins with the words on the button, so asking for
   * it by what it shows still finds it.
   */
  protected readonly label = computed(() => {
    const example = this.title() ?? this.example();

    return example ? `${this.open() ? 'Hide code' : 'View code'}: ${example}` : null;
  });
  /** The file being shown, of {@link tabs}. */
  protected readonly active = signal(0);
  /** Highlighted code by file, filled in as each is first shown. */
  protected readonly html = signal<Record<string, SafeHtml>>({});
  protected readonly id = `dev-code-${count++}`;

  readonly #sanitizer = inject(DomSanitizer);
  readonly #highlighter = inject(Highlighter);

  protected async toggle() {
    this.open.update((open) => !open);
    if (this.open()) await this.show(this.active());
  }

  protected async show(index: number) {
    this.active.set(index);
    const { file, lang } = this.tabs()[index];
    if (this.html()[file]) return;

    if (!SOURCES.has(file)) SOURCES.set(file, read(file));
    const text = (await SOURCES.get(file)) ?? '';

    const example = this.example();
    const html = await this.#highlighter.highlight(
      example ? snippet(text, example) : text.trimEnd(),
      lang,
    );
    // Trusted: generated here by Shiki from the app's own source.
    const code = this.#sanitizer.bypassSecurityTrustHtml(html);
    this.html.update((all) => ({ ...all, [file]: code }));
  }
}
