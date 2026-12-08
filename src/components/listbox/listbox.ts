// Globals
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  InjectionToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';

// Components
import type { AcOption } from './option';

export type AcListboxOrientation = 'vertical' | 'horizontal';

export type AcListboxSelectionMode = 'follow' | 'explicit';

/** Defaults for every `acListbox` below the provider. */
export interface AcListboxConfig {
  selectionMode?: AcListboxSelectionMode;
  /**
   * Whether something else holds the focus and drives the list: a select's trigger, say. The
   * list then leaves the tab order and lets its host name the active option.
   */
  hosted?: boolean;
}

/** Provide this to change listbox defaults for a subtree. A select's popup does. */
export const AC_LISTBOX_CONFIG = new InjectionToken<AcListboxConfig>('AC_LISTBOX_CONFIG');

let nextId = 0;

/**
 * A list of options to select one from, shaped after `ngListbox` of `@angular/aria`: the same
 * inputs and the same `ngOption` beneath. Unlike Aria's it selects a single option, so `value`
 * is that option's value and not a list.
 *
 * Focus stays on the list and the active option is named through `aria-activedescendant`.
 * On its own it is a tab stop that handles its keys; inside a select's popup the trigger keeps
 * the focus and hands the keys over through `handleKeydown`.
 */
@Component({
  selector: '[acListbox]',
  exportAs: 'acListbox',
  templateUrl: './listbox.html',
  styleUrl: './listbox.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ac-listbox',
    role: 'listbox',
    '[id]': 'id()',
    '[attr.tabindex]': 'hostTabIndex()',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.aria-readonly]': 'readonly() ? "true" : null',
    '[attr.aria-activedescendant]': 'hosted ? null : activeDescendant()',
    '(keydown)': 'hosted || handleKeydown($event)',
    '(focus)': 'onFocus()',
  },
})
export class AcListbox<V> {
  readonly #config = inject(AC_LISTBOX_CONFIG, { optional: true });

  /** The host element. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly id = input(`ac-listbox-${nextId++}`);
  readonly orientation = input<AcListboxOrientation>('vertical');

  /** Whether moving past the last option arrives at the first, and back. */
  readonly wrap = input(true, { transform: booleanAttribute });

  /**
   * `follow`: the active option is the selected one. `explicit`: an option is selected by a
   * click, Enter or Space.
   */
  readonly selectionMode = input<AcListboxSelectionMode>(this.#config?.selectionMode ?? 'follow');

  /** How long, in milliseconds, typed letters keep adding to one search. */
  readonly typeaheadDelay = input(500, { transform: numberAttribute });

  readonly disabled = input(false, { transform: booleanAttribute });

  /** Whether the list can be moved through but its selection not changed. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly tabIndex = input<number | undefined, unknown>(undefined, {
    alias: 'tabindex',
    transform: (value) => (value == null ? undefined : numberAttribute(value)),
  });

  /** The value of the selected option. */
  readonly value = model<V>();

  /**
   * Emits the option a person picked, by click, Enter or Space, whether or not that changed
   * the selection. Moving through a list that selects as it goes does not count.
   */
  readonly commit = output<AcOption<V>>();

  readonly #options = signal<AcOption<V>[]>([]);
  readonly #active = signal<AcOption<V> | undefined>(undefined);

  /** The id of the active option. */
  readonly activeDescendant = computed(() => this.#active()?.id());

  /** The selected option. */
  readonly selectedOption = computed(() => {
    const value = this.value();

    return value === undefined
      ? undefined
      : this.#options().find((option) => option.value() === value);
  });

  /** Whether something else holds the focus and drives the list. */
  protected readonly hosted = this.#config?.hosted ?? false;

  protected readonly hostTabIndex = computed(
    () => this.tabIndex() ?? (this.hosted || this.disabled() ? -1 : 0),
  );

  #search = '';
  #searchTimer: ReturnType<typeof setTimeout> | undefined;

  /** Scrolls the active option into view. */
  scrollActiveItemIntoView(options: ScrollIntoViewOptions = { block: 'nearest' }) {
    this.#active()?.element.scrollIntoView?.(options);
  }

  /** Makes the first option that is not disabled the active one. */
  gotoFirst() {
    this.#goto(this.#enabled()[0]);
  }

  /** Makes the option at `index` the active one. */
  gotoIndex(index: number) {
    this.#goto(this.#ordered()[index]);
  }

  /** Makes the selected option the active one, or the first where nothing is selected. */
  gotoSelected() {
    const selected = this.selectedOption();

    if (selected && !selected.disabled()) {
      this.#goto(selected);
    } else {
      this.gotoFirst();
    }
  }

  /**
   * Handles a key the way the list does when it has the focus, and says whether it was one of
   * its own. For whatever holds the focus on the list's behalf: a select's trigger.
   */
  handleKeydown(event: KeyboardEvent) {
    if (this.disabled() || event.altKey || event.ctrlKey || event.metaKey) {
      return false;
    }

    const vertical = this.orientation() === 'vertical';
    const rtl = getComputedStyle(this.element).direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';

    switch (event.key) {
      case next:
        this.#step(1);
        break;
      case previous:
        this.#step(-1);
        break;
      case 'Home':
        this.#goto(this.#enabled()[0]);
        break;
      case 'End':
        this.#goto(this.#enabled().at(-1));
        break;
      case 'Enter':
        this.#selectActive();
        break;
      case ' ':
        // A space while letters are being typed belongs to the search.
        if (this.#search) {
          this.#typeahead(' ');
        } else {
          this.#selectActive();
        }
        break;
      default:
        if (event.key.length !== 1) {
          return false;
        }
        this.#typeahead(event.key);
    }

    event.preventDefault();
    return true;
  }

  /** @docs-private For `acOption`: joins the list. */
  register(option: AcOption<V>) {
    this.#options.update((options) => [...options, option]);
  }

  /** @docs-private For `acOption`: leaves the list. */
  unregister(option: AcOption<V>) {
    this.#options.update((options) => options.filter((other) => other !== option));

    if (this.#active() === option) {
      this.#active.set(undefined);
    }
  }

  /** @docs-private For `acOption`: whether it is the active one. */
  isActive(option: AcOption<V>) {
    return this.#active() === option;
  }

  /** @docs-private For `acOption`: the pointer is over it. */
  activate(option: AcOption<V>) {
    if (!this.disabled() && !option.disabled()) {
      this.#active.set(option);
    }
  }

  /** @docs-private For `acOption`: it was clicked. */
  select(option: AcOption<V>) {
    if (this.disabled() || this.readonly() || option.disabled()) {
      return;
    }

    this.#active.set(option);
    this.value.set(option.value());
    this.commit.emit(option);
  }

  /** Arriving by keyboard lands on the selection, not on nothing. */
  protected onFocus() {
    if (!this.#active()) {
      this.gotoSelected();
    }
  }

  /** The options in the order of the page, which is not always the order they were created in. */
  #ordered() {
    return [...this.#options()].sort((a, b) =>
      a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
  }

  #enabled() {
    return this.#ordered().filter((option) => !option.disabled());
  }

  #step(delta: 1 | -1) {
    const options = this.#enabled();
    const active = this.#active();
    const index = active ? options.indexOf(active) : -1;

    if (index === -1) {
      this.#goto(delta === 1 ? options[0] : options.at(-1));
      return;
    }

    const target = index + delta;
    const wrapped = (target + options.length) % options.length;
    this.#goto(this.wrap() ? options[wrapped] : (options[target] ?? active));
  }

  #goto(option: AcOption<V> | undefined) {
    if (!option) {
      return;
    }

    this.#active.set(option);
    this.scrollActiveItemIntoView();

    if (this.selectionMode() === 'follow' && !this.readonly()) {
      this.value.set(option.value());
    }
  }

  #selectActive() {
    const active = this.#active();

    if (active) {
      this.select(active);
    }
  }

  /** Letters typed in quick succession spell the start of an option's label. */
  #typeahead(character: string) {
    clearTimeout(this.#searchTimer);
    this.#search += character.toLowerCase();
    this.#searchTimer = setTimeout(() => (this.#search = ''), this.typeaheadDelay());

    const options = this.#enabled();
    const active = this.#active();
    // One letter, typed again, moves on to the next match; a longer search stays where it fits.
    const from = active ? options.indexOf(active) + (this.#search.length === 1 ? 1 : 0) : 0;
    const candidates = [...options.slice(from), ...options.slice(0, from)];

    this.#goto(
      candidates.find((option) => option.searchLabel().toLowerCase().startsWith(this.#search)),
    );
  }
}

/** Options that belong together, named by the `acOptionGroupLabel` inside. */
@Directive({
  selector: '[acOptionGroup]',
  host: {
    class: 'ac-option-group',
    role: 'group',
    '[attr.aria-labelledby]': 'labelId()',
  },
})
export class AcOptionGroup {
  /** @docs-private Set by the group's label. */
  readonly labelId = signal<string | null>(null);
}

/** The name of an `acOptionGroup`. */
@Directive({
  selector: '[acOptionGroupLabel]',
  host: { class: 'ac-option-group-label', '[id]': 'id()' },
})
export class AcOptionGroupLabel {
  readonly id = input(`ac-option-group-label-${nextId++}`);

  constructor() {
    const group = inject(AcOptionGroup, { optional: true });
    effect(() => group?.labelId.set(this.id()));
  }
}

/** A line between groups of options. */
@Directive({
  selector: '[acListboxSeparator]',
  host: { class: 'ac-listbox-separator', role: 'separator' },
})
export class AcListboxSeparator {}
