// Globals
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

export type AcButtonVariant =
  'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';

export type AcButtonSize =
  'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

/** Defaults for every `acButton` below the provider. */
export interface AcButtonConfig {
  variant?: AcButtonVariant;
  size?: AcButtonSize;
  /** `type` attribute given to `<button>` elements that do not set one themselves. */
  type?: 'button' | 'submit' | 'reset';
}

/**
 * Provide this to change button defaults for a subtree. Containers use it too: a form field
 * makes its buttons small, ghost and non-submitting this way.
 */
export const AC_BUTTON_CONFIG = new InjectionToken<AcButtonConfig>('AC_BUTTON_CONFIG');

/**
 * A button or link. Text goes in a label whose box is trimmed to the letters, which is what
 * keeps it optically centred; icons are recognised and laid out beside it. An icon written
 * after the text needs `acButtonIconEnd` to stay there, since projection cannot see the order
 * of text and elements.
 *
 * Progress follows Angular Material's button API, so the markup moves between the two
 * unchanged: `[showProgress]` swaps the content for whatever carries `progressIndicator`
 * (a `<mat-spinner progressIndicator diameter="16" />`, say), keeping the button's size.
 */
@Component({
  selector: 'button[acButton], a[acButton]',
  // The first slot lists the icon elements of the common icon sets, so they are laid out apart
  // from the label. `[acButtonIcon]` opts in anything not listed.
  template: `
    <ng-content
      select="
        svg:not([acButtonIconEnd]),
        img:not([acButtonIconEnd]),
        mat-icon:not([acButtonIconEnd]),
        ng-icon:not([acButtonIconEnd]),
        lucide-icon:not([acButtonIconEnd]),
        .material-icons:not([acButtonIconEnd]),
        .material-symbols-outlined:not([acButtonIconEnd]),
        .material-symbols-rounded:not([acButtonIconEnd]),
        .material-symbols-sharp:not([acButtonIconEnd]),
        [acButtonIcon]:not([acButtonIconEnd])
      "
    />
    <span class="ac-button-label"><ng-content /></span>
    <ng-content select="[acButtonIconEnd]" />
    @if (showProgress()) {
      <span class="ac-button-progress"><ng-content select="[progressIndicator]" /></span>
    }
  `,
  styleUrl: './button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ac-button',
    '[class]': 'classes()',
    '[attr.disabled]': 'nativeDisabled()',
    '[attr.aria-disabled]': 'ariaDisabled()',
    '[attr.aria-busy]': 'showProgress() ? "true" : null',
    '[attr.tabindex]': 'hostTabIndex()',
  },
})
export class AcButton {
  private readonly config = inject(AC_BUTTON_CONFIG, { optional: true });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isAnchor = this.element.tagName === 'A';

  readonly variant = input<AcButtonVariant>(this.config?.variant ?? 'default');
  readonly size = input<AcButtonSize>(this.config?.size ?? 'default');

  /** Whether the button is disabled. Works on anchors too, which have no native `disabled`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Keeps a disabled button focusable and hoverable (announced through `aria-disabled`, not
   * removed from the tab order), so a tooltip can still explain why it is disabled.
   */
  readonly disabledInteractive = input(false, { transform: booleanAttribute });

  /**
   * Whether the button shows its `progressIndicator` in place of its content. The button stays
   * focusable and is announced as busy; it ignores activation until the work is over, so a
   * submit cannot be sent twice.
   */
  readonly showProgress = input(false, { transform: booleanAttribute });

  readonly tabIndex = input<number | null, unknown>(null, {
    alias: 'tabindex',
    transform: (value) => (value == null ? null : numberAttribute(value)),
  });

  protected readonly classes = computed(
    () => `ac-button-${this.variant()} ac-button-size-${this.size()}`,
  );

  /** The native attribute: only real buttons have one, and not while staying interactive. */
  protected readonly nativeDisabled = computed(() =>
    this.disabled() && !this.isAnchor && !this.disabledInteractive() ? '' : null,
  );

  /** State is announced through ARIA wherever the native attribute is not doing it. */
  protected readonly ariaDisabled = computed(() =>
    this.disabled() && (this.isAnchor || this.disabledInteractive()) ? 'true' : null,
  );

  /** A disabled anchor leaves the tab order unless it is meant to stay interactive. */
  protected readonly hostTabIndex = computed(() =>
    this.disabled() && this.isAnchor && !this.disabledInteractive() ? -1 : this.tabIndex(),
  );

  constructor() {
    if (this.config?.type && !this.isAnchor && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', this.config.type);
    }

    // `aria-disabled` alone does not stop activation, so a disabled button swallows its clicks,
    // and so does a busy one. That covers a form's implicit submission too: Enter in a field
    // clicks the submit button.
    // Registered here, in the capture phase, so it runs before any `(click)` the consumer put
    // on the same element; a host listener would be attached after those and run too late.
    this.element.addEventListener(
      'click',
      (event) => {
        if (this.disabled() || this.showProgress()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
  }
}
