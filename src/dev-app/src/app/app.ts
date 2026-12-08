// Globals
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

// Material
import { MatIcon } from '@angular/material/icon';

// Angular Components
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcListbox, AcOption } from '@h-k-dev/angular-components/listbox';
import { AcSelect, AcSelectPopup, AcSelectValue } from '@h-k-dev/angular-components/select';

// Core
import { Viewport } from './core/layout/viewport';
import { THEME_PREFERENCES, Theme } from './core/theme/theme';

// App
import { Backdrop } from './backdrop/backdrop';

@Component({
  selector: 'dev-root',
  imports: [
    // Globals
    RouterLink,
    RouterLinkActive,
    RouterOutlet,

    // Material
    MatIcon,

    // Angular Components
    AcButton,
    AcListbox,
    AcOption,
    AcSelect,
    AcSelectPopup,
    AcSelectValue,

    // App
    Backdrop,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.compact]': 'viewport.compact()',
    '(document:keydown.escape)': 'close()',
  },
})
export class App {
  protected readonly viewport = inject(Viewport);
  protected readonly theme = inject(Theme);

  protected readonly preferences = THEME_PREFERENCES;

  protected readonly pages = [
    { path: 'button', label: 'Button' },
    { path: 'form-field', label: 'Form field' },
    { path: 'select', label: 'Select' },
  ];

  /** What belongs to the whole app rather than to one component. */
  protected readonly guides = [{ path: 'theming', label: 'Theming' }];

  /** The drawer, where the navigation is one ({@link Viewport.compact}). */
  protected readonly open = signal(false);
  protected readonly hidden = computed(() => this.viewport.compact() && !this.open());
  /** The drawer is up: everything behind it is inert. */
  protected readonly modal = computed(() => this.viewport.compact() && this.open());

  readonly #injector = inject(Injector);
  // Queries cannot be `#` private: Angular's compiler has to reach them from outside the class.
  // Read as the element: on its own, a reference on a component's host is the component.
  private readonly menu = viewChild('menu', { read: ElementRef<HTMLElement> });
  private readonly drawer = viewChild.required<ElementRef<HTMLElement>>('drawer');
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  /** Takes focus to the content, so the next Tab lands on its first control. */
  protected skip(event: Event) {
    event.preventDefault();
    this.content().nativeElement.focus();
  }

  /** Opens the drawer and takes focus into it: to the page being shown, else the first link. */
  protected show() {
    this.open.set(true);
    this.#afterRender(() =>
      this.drawer().nativeElement.querySelector<HTMLElement>('[aria-current="page"], a')?.focus(),
    );
  }

  /** Closes the drawer and hands focus back to the button that opened it. */
  protected close() {
    if (!this.modal()) return;
    this.open.set(false);
    this.#afterRender(() => this.menu()?.nativeElement.focus());
  }

  #afterRender(read: () => void) {
    afterNextRender({ read }, { injector: this.#injector });
  }
}
