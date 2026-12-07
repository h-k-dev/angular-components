import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { AcButton, AcButtonSize, AcButtonVariant } from '@h-k-dev/angular-components/button';

@Component({
  selector: 'dev-button-demo',
  imports: [AcButton, MatIcon],
  templateUrl: './button-demo.html',
  styleUrl: '../demo.scss',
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
