// Globals
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';

// Components
import { AcListbox } from './listbox';

let nextId = 0;

/** An option of an `acListbox`, shaped after `ngOption` of `@angular/aria`. */
@Component({
  selector: '[acOption]',
  exportAs: 'acOption',
  templateUrl: './option.html',
  styleUrl: './option.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ac-option',
    role: 'option',
    '[id]': 'id()',
    '[class.ac-option-active]': 'active()',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '(click)': 'listbox.select(this)',
    '(pointermove)': 'active() || listbox.activate(this)',
  },
})
export class AcOption<V> {
  protected readonly listbox = inject<AcListbox<V>>(AcListbox);

  /** The host element. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly id = input(`ac-option-${nextId++}`);
  readonly value = input.required<V>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * What typing ahead searches, and what a select shows once this is chosen. Left out, it is
   * the option's text, read when it is needed: give it wherever that text changes on its own.
   */
  readonly label = input<string>();

  /** Whether the option is the one keys and the pointer are on. */
  readonly active = computed(() => this.listbox.isActive(this));

  /** Whether the option is selected. */
  readonly selected = computed(() => this.listbox.value() === this.value());

  constructor() {
    this.listbox.register(this);
    inject(DestroyRef).onDestroy(() => this.listbox.unregister(this));
  }

  /** The label, or the option's own text. */
  searchLabel() {
    return this.label() ?? this.element.textContent?.trim() ?? '';
  }
}
