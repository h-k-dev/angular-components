// Globals
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';

// Library
import { filter, map } from 'rxjs';

const TABS = [
  { path: 'overview', label: 'Overview' },
  { path: 'api', label: 'API' },
  { path: 'styling', label: 'Styling' },
];

/** A component's page: its name over the three tabs every component has, each a route. */
@Component({
  selector: 'dev-component-page',
  imports: [
    // Globals
    RouterLink,
    RouterOutlet,
  ],
  templateUrl: './component-page.html',
  styleUrl: './component-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentPage {
  readonly #router = inject(Router);

  /** The component's name, from the route's data. */
  readonly name = input.required<string>();

  protected readonly tabs = TABS;

  readonly #url = toSignal(
    this.#router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.#router.url },
  );

  /** The tab being shown: the last segment of the URL. */
  protected readonly active = computed(() => this.#url().split(/[/?#]/).filter(Boolean).at(-1));

  /** Arrow keys, Home and End move focus along the tab list; Enter or Space follows the tab. */
  protected move(event: KeyboardEvent) {
    const tabs = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('a')];
    const current = tabs.indexOf(event.target as HTMLElement);
    const last = tabs.length - 1;
    const backwards = getComputedStyle(tabs[0]).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const forwards = backwards === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    const next =
      event.key === forwards
        ? (current + 1) % tabs.length
        : event.key === backwards
          ? (current + last) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;

    if (next >= 0) {
      event.preventDefault();
      tabs[next].focus();
    } else if (event.key === ' ') {
      event.preventDefault();
      tabs[current]?.click();
    }
  }
}
