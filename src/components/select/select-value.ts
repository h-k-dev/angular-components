// Globals
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core';

// Components
import { AcSelect } from './select';

/**
 * Shows what is selected, inside an `acSelect`: the labels of the selected options, or the
 * placeholder while there are none. Leave it out to write the trigger's content yourself.
 */
@Component({
  selector: '[acSelectValue]',
  templateUrl: './select-value.html',
  styleUrl: './select-value.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ac-select-value',
    '[class.ac-select-value-placeholder]': '!select.displayValue()',
  },
})
export class AcSelectValue {
  protected readonly select = inject(AcSelect);

  readonly placeholder = input('');
}
