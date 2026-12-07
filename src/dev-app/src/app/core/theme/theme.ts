// Globals
import { DOCUMENT, Service, effect, inject, signal } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';

const KEY = 'dev-theme';
export const THEME_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark'];

/** The dev app's light or dark. `system`, the default, leaves `color-scheme`
    at `light dark`, so every `light-dark()` fallback in the library follows
    the OS; the other two pin it. This browser keeps the choice. */
@Service()
export class Theme {
  readonly #document = inject(DOCUMENT);
  readonly #preference = signal(this.#stored());

  /** What was chosen: light, dark, or the system's. */
  readonly preference = this.#preference.asReadonly();

  constructor() {
    effect(() => {
      const preference = this.#preference();
      this.#document.documentElement.style.colorScheme =
        preference === 'system' ? 'light dark' : preference;
    });
  }

  /** Chooses the theme. */
  choose(preference: string) {
    const next = THEME_PREFERENCES.find((option) => option === preference) ?? 'system';
    try {
      this.#document.defaultView?.localStorage.setItem(KEY, next);
    } catch {
      // Storage is off (private mode, a blocked cookie jar): the choice lasts the visit.
    }
    this.#preference.set(next);
  }

  #stored(): ThemePreference {
    try {
      const stored = this.#document.defaultView?.localStorage.getItem(KEY);
      return THEME_PREFERENCES.find((preference) => preference === stored) ?? 'system';
    } catch {
      return 'system';
    }
  }
}
