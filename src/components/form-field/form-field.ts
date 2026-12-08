// Globals
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  contentChild,
  inject,
  input,
} from '@angular/core';

// Angular Components
import { AC_BUTTON_CONFIG, AcButtonConfig } from '@h-k-dev/angular-components/button';
import { AcInput } from '@h-k-dev/angular-components/input';

/** Elements that handle their own clicks, so the group must not steal focus from them. */
const INTERACTIVE = 'button, a, input, textarea, select, [contenteditable]';

/** Buttons inside a group are small, quiet and never submit a form by accident. */
const BUTTON_CONFIG: AcButtonConfig = { variant: 'ghost', size: 'xs', type: 'button' };

/**
 * Marks a custom or third-party element as the group's control, for when the control is not an
 * `acInput`. The element must be focusable.
 */
@Directive({
  selector: '[acFormFieldControl]',
  host: { class: 'ac-form-field-control' },
})
export class AcFormFieldControl {
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  focus(options?: FocusOptions) {
    this.#element.focus(options);
  }
}

/**
 * Draws one border, focus ring and invalid state around an `acInput` and whatever is placed
 * before or after it with `acPrefix` / `acSuffix`.
 */
@Component({
  selector: 'ac-form-field, [acFormField]',
  templateUrl: './form-field.html',
  styleUrl: './form-field.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: AC_BUTTON_CONFIG, useValue: BUTTON_CONFIG }],
  host: {
    class: 'ac-form-field',
    role: 'group',
    '(click)': 'focusControl($event)',
  },
})
export class AcFormField {
  // Queries cannot be `#` private: Angular's compiler has to reach them from outside the class.
  private readonly input = contentChild(AcInput);
  private readonly customControl = contentChild(AcFormFieldControl);

  /** Clicking the group's dead space (padding, icons, text) behaves like clicking the control. */
  protected focusControl(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) {
      return;
    }

    (this.input() ?? this.customControl())?.focus();
  }
}

/**
 * Puts any element before the control: `<span acPrefix>$</span>`, `<svg acPrefix>`,
 * `<button acPrefix acButton>`. Add `block` to make it a full-width row above the control
 * instead.
 */
@Directive({
  selector: '[acPrefix]',
  host: { class: 'ac-prefix', '[class.ac-prefix-block]': 'block()' },
})
export class AcPrefix {
  readonly block = input(false, { transform: booleanAttribute });
}

/**
 * Puts any element after the control. Add `block` to make it a full-width row below the
 * control instead.
 */
@Directive({
  selector: '[acSuffix]',
  host: { class: 'ac-suffix', '[class.ac-suffix-block]': 'block()' },
})
export class AcSuffix {
  readonly block = input(false, { transform: booleanAttribute });
}
