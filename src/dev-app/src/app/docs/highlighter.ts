// Globals
import { Service } from '@angular/core';

/** Turns code into highlighted HTML. A service, so a test can stand in for the real one. */
@Service()
export class Highlighter {
  /** Shiki is loaded with the first call. */
  async highlight(code: string, lang: string) {
    const { codeToHtml } = await import('shiki');
    return await codeToHtml(code, {
      lang,
      themes: { light: 'github-light', dark: 'github-dark' },
      // One colour per token as `light-dark()`, so it follows the page's colour scheme.
      defaultColor: 'light-dark()',
      // Shiki would make every block a tab stop. Left alone, the browser makes one only of code
      // that really scrolls, which is the only code the keyboard has anything to do with.
      tabindex: false,
    });
  }
}
