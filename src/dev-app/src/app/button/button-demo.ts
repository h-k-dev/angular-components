// Globals
import { ChangeDetectionStrategy, Component } from '@angular/core';

// Material
import { MatIcon } from '@angular/material/icon';

// Angular Components
import { AcButton, AcButtonSize, AcButtonVariant } from '@h-k-dev/angular-components/button';

// App
import { Code } from '../docs/code';

@Component({
  selector: 'dev-button-demo',
  imports: [
    // Material
    MatIcon,

    // Angular Components
    AcButton,

    // App
    Code,
  ],
  templateUrl: './button-demo.html',
  styleUrl: './button-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemo {
  protected readonly variants: AcButtonVariant[] = [
    'default',
    'secondary',
    'outline',
    'ghost',
    'destructive',
    'link',
  ];
  protected readonly sizes: AcButtonSize[] = ['xs', 'sm', 'default', 'lg'];
  protected readonly iconSizes: AcButtonSize[] = ['icon-xs', 'icon-sm', 'icon', 'icon-lg'];
}
