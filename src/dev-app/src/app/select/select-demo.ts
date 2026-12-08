// Globals
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

// Angular Components
import {
  AcListbox,
  AcListboxSeparator,
  AcOption,
  AcOptionGroup,
  AcOptionGroupLabel,
} from '@h-k-dev/angular-components/listbox';
import { AcSelect, AcSelectPopup, AcSelectValue } from '@h-k-dev/angular-components/select';

// App
import { Code } from '../docs/code';

@Component({
  selector: 'dev-select-demo',
  imports: [
    // Angular Components
    AcListbox,
    AcListboxSeparator,
    AcOption,
    AcOptionGroup,
    AcOptionGroupLabel,
    AcSelect,
    AcSelectPopup,
    AcSelectValue,

    // App
    Code,
  ],
  templateUrl: './select-demo.html',
  styleUrl: './select-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectDemo {
  protected readonly fruits = ['Apple', 'Banana', 'Blueberry', 'Grapes', 'Pineapple'];
  protected readonly fruit = signal<string | undefined>(undefined);

  protected readonly zones = [
    {
      label: 'North America',
      zones: [
        { value: 'est', label: 'Eastern Standard Time' },
        { value: 'cst', label: 'Central Standard Time' },
        { value: 'mst', label: 'Mountain Standard Time' },
        { value: 'pst', label: 'Pacific Standard Time' },
      ],
    },
    {
      label: 'Europe and Africa',
      zones: [
        { value: 'gmt', label: 'Greenwich Mean Time' },
        { value: 'cet', label: 'Central European Time' },
        { value: 'eet', label: 'Eastern European Time' },
        { value: 'cat', label: 'Central Africa Time' },
      ],
    },
    {
      label: 'Asia and Australia',
      zones: [
        { value: 'ist', label: 'India Standard Time' },
        { value: 'cst-china', label: 'China Standard Time' },
        { value: 'jst', label: 'Japan Standard Time' },
        { value: 'aest', label: 'Australian Eastern Standard Time' },
      ],
    },
  ];
  protected readonly zone = signal<string | undefined>(undefined);

  protected readonly toppings = ['Cheese', 'Mushrooms', 'Olives', 'Peppers', 'Onions'];
  protected readonly topping = signal<string | undefined>(undefined);

  protected readonly size = signal<string | undefined>(undefined);
}
