// Globals
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';

// Angular Components
import { AC_LISTBOX_CONFIG, AcListbox, AcListboxConfig } from '@h-k-dev/angular-components/listbox';

export type AcSelectSize = 'default' | 'sm';

/** The list in a popup is driven from the trigger, and picks only when told to. */
const LISTBOX_CONFIG: AcListboxConfig = { selectionMode: 'explicit', hosted: true };

/** How close to the window's edge, in pixels, a popup laid over its trigger may come. */
const WINDOW_MARGIN = 4;

/** Keys that open a closed select. */
const OPENING_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

let nextId = 0;

/**
 * The trigger of a select, shaped after `ngCombobox` of `@angular/aria` on an element that is
 * not typed into: it owns `expanded`, keeps the focus, and hands the keys to the list in its
 * popup. The popup is a sibling, tied to it by reference:
 *
 * ```html
 * <button acSelect #select="acSelect">
 *   <span acSelectValue placeholder="Pick a fruit"></span>
 * </button>
 * <div acSelectPopup [select]="select">
 *   <div acListbox [(value)]="fruit">
 *     <div acOption value="apple">Apple</div>
 *   </div>
 * </div>
 * ```
 *
 * Where Aria leaves showing and placing the popup to the CDK's overlay, this uses the
 * platform: the popup is a `popover`, placed against the trigger by CSS anchor positioning.
 */
@Component({
  selector: 'button[acSelect]',
  exportAs: 'acSelect',
  templateUrl: './select.html',
  styleUrl: './select.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ac-select',
    role: 'combobox',
    'aria-haspopup': 'listbox',
    '[class.ac-select-size-sm]': 'size() === "sm"',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.aria-expanded]': 'expanded()',
    '[attr.aria-controls]': 'listbox()?.id()',
    '[attr.aria-activedescendant]': 'expanded() ? listbox()?.activeDescendant() : null',
    // Not what opens the popup (the click handler does): it tells the browser the two belong
    // together, so a press on the trigger is not taken for a press outside the open popup.
    '[attr.popovertarget]': 'popup()?.id()',
    '[style.anchor-name]': 'anchorName',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
    '(keyup)': 'onKeyup($event)',
  },
})
export class AcSelect {
  /** The host element. */
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  readonly size = input<AcSelectSize>('default');
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Whether the popup is open. */
  readonly expanded = model(false);

  /** @docs-private The name the popup is anchored to. */
  readonly anchorName = `--ac-select-${nextId++}`;

  /** @docs-private Set by the popup that names this select. */
  readonly popup = signal<AcSelectPopup | undefined>(undefined);

  protected readonly listbox = computed(() => this.popup()?.listbox());

  /** The label of the selected option. Empty where nothing is selected. */
  readonly displayValue = computed(() => this.listbox()?.selectedOption()?.searchLabel() ?? '');

  constructor() {
    // A button in a form submits it unless told otherwise.
    if (!this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }

  open() {
    if (!this.disabled()) {
      this.expanded.set(true);
    }
  }

  close() {
    this.expanded.set(false);
  }

  toggle() {
    if (this.expanded()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onClick(event: MouseEvent) {
    // The browser would toggle the popover itself; the state lives in `expanded` instead.
    event.preventDefault();
    this.toggle();
  }

  protected onKeydown(event: KeyboardEvent) {
    if (this.disabled()) {
      return;
    }

    if (!this.expanded()) {
      if (OPENING_KEYS.includes(event.key)) {
        event.preventDefault();
        this.open();
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (event.key === 'Tab') {
      // The focus moves on, and the popup does not stay behind.
      this.close();
    } else {
      this.listbox()?.handleKeydown(event);
    }
  }

  /** A button clicks itself when Space is let go; the keydown has already done the work. */
  protected onKeyup(event: KeyboardEvent) {
    if (event.key === ' ') {
      event.preventDefault();
    }
  }
}

/**
 * The popup of a select, shaped after `ngComboboxPopup` of `@angular/aria`, and holding an
 * `acListbox`. A `popover`: it opens in the top layer, above everything and clipped by
 * nothing, and the browser closes it on Escape or a press outside.
 */
@Directive({
  selector: '[acSelectPopup]',
  exportAs: 'acSelectPopup',
  providers: [{ provide: AC_LISTBOX_CONFIG, useValue: LISTBOX_CONFIG }],
  host: {
    class: 'ac-select-popup',
    popover: 'auto',
    '[id]': 'id()',
    '[style.position-anchor]': 'select().anchorName',
    '(toggle)': 'onToggle($event)',
    '(mousedown)': '$event.preventDefault()',
  },
})
export class AcSelectPopup {
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** The select the popup belongs to. */
  readonly select = input.required<AcSelect>();

  readonly id = input(`ac-select-popup-${nextId++}`);

  /**
   * Whether the popup opens over the trigger, the selected option lying where the trigger's
   * value was, as a native select does. It drops below or above where the window has no room
   * for that. Turned off, it always drops below or above.
   */
  readonly alignItemWithTrigger = input(true, { transform: booleanAttribute });

  /** @docs-private The list inside. A query, so it cannot be `#` private. */
  readonly listbox = contentChild(AcListbox);

  constructor() {
    effect((onCleanup) => {
      const select = this.select();
      select.popup.set(this);
      onCleanup(() => select.popup.set(undefined));
    });

    // `expanded` is the state; the popover follows it.
    effect(() => {
      const expanded = this.select().expanded();
      const listbox = this.listbox();

      // Not every environment has popovers: a test's DOM, say. The state still holds there.
      if (this.#element.matches?.(':popover-open') !== expanded) {
        try {
          if (expanded) {
            this.#element.showPopover?.();
          } else {
            this.#element.hidePopover?.();
          }
        } catch {
          // Not connected yet, or already in the state asked for.
        }
      }

      // Untracked: where the list goes from here is its own business, not a reason to run again.
      if (expanded) {
        const aligned = this.alignItemWithTrigger();
        untracked(() => {
          listbox?.gotoSelected();
          this.#align(aligned ? listbox : undefined);
        });
      }
    });

    // Picking an option closes the popup, whether or not it changed the selection.
    effect((onCleanup) => {
      const subscription = this.listbox()?.commit.subscribe(() => this.select().close());
      onCleanup(() => subscription?.unsubscribe());
    });
  }

  /**
   * Lays the popup over the trigger where the window has room for that: measures how far it
   * has to move for the list's active option to lie on the trigger (the option's middle on the
   * trigger's middle, the option's text where the trigger's starts) and hands the stylesheet
   * the distances. With nothing to align, or no room, the popup drops below or above instead.
   */
  #align(listbox: AcListbox<unknown> | undefined) {
    const popup = this.#element;
    const trigger = this.select().element;
    const id = listbox?.activeDescendant();
    const option = id ? popup.ownerDocument.getElementById(id) : null;

    popup.classList.toggle('ac-select-popup-aligned', !!option);

    if (!option) {
      return;
    }

    // Offsets, not client rectangles: only the trigger's place in the window is needed.
    const rtl = getComputedStyle(popup).direction === 'rtl';
    const inlineStart = rtl
      ? popup.clientWidth - option.offsetLeft - option.offsetWidth
      : option.offsetLeft;
    const block =
      popup.clientTop +
      option.offsetTop -
      popup.scrollTop +
      (option.offsetHeight - trigger.offsetHeight) / 2;
    const inline = popup.clientLeft + inlineStart + contentStart(option) - contentStart(trigger);

    const top = trigger.getBoundingClientRect().top - block;
    const view = popup.ownerDocument.defaultView;
    const fits =
      top >= WINDOW_MARGIN && top + popup.offsetHeight <= (view?.innerHeight ?? 0) - WINDOW_MARGIN;

    if (fits) {
      popup.style.setProperty('--_ac-select-popup-shift-block', `${block}px`);
      popup.style.setProperty('--_ac-select-popup-shift-inline', `${inline}px`);
    } else {
      popup.classList.remove('ac-select-popup-aligned');
    }
  }

  /** The browser closed it (Escape, a press outside): the state follows. */
  protected onToggle(event: Event) {
    this.select().expanded.set((event as ToggleEvent).newState === 'open');
  }
}

/** How far inside its own start edge an element's content begins: its border and padding. */
function contentStart(element: HTMLElement) {
  const style = getComputedStyle(element);

  return (
    (parseFloat(style.borderInlineStartWidth) || 0) + (parseFloat(style.paddingInlineStart) || 0)
  );
}
