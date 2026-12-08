// Globals
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  inject,
} from '@angular/core';

// Angular Components
import { loadStyles } from '@h-k-dev/angular-components/core';

/** Carries the input stylesheet; see `loadStyles`. */
@Component({
  templateUrl: './input.html',
  styleUrl: './input.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AcInputStyles {}

/** A text field. Works on its own or as the control of an `ac-form-field`. */
@Directive({
  selector: 'input[acInput], textarea[acInput]',
  host: { class: 'ac-input' },
})
export class AcInput {
  readonly #element =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;

  constructor() {
    loadStyles(AcInputStyles);
  }

  focus(options?: FocusOptions) {
    this.#element.focus(options);
  }
}
