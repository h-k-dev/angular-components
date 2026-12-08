// Globals
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

// Material
import { MatIcon } from '@angular/material/icon';

// Angular Components
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcFormField, AcPrefix, AcSuffix } from '@h-k-dev/angular-components/form-field';
import { AcInput } from '@h-k-dev/angular-components/input';

// App
import { Code } from '../docs/code';
import { SubscribeExample } from './subscribe-example';

@Component({
  selector: 'dev-form-field-demo',
  imports: [
    // Globals
    NgTemplateOutlet,

    // Material
    MatIcon,

    // Angular Components
    AcButton,
    AcFormField,
    AcInput,
    AcPrefix,
    AcSuffix,

    // App
    Code,
    SubscribeExample,
  ],
  templateUrl: './form-field-demo.html',
  styleUrl: './form-field-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldDemo {
  protected readonly maxLength = 280;
  protected readonly post = signal('');
  protected readonly remaining = computed(() => this.maxLength - this.post().length);
  protected readonly themed = signal(false);
}
